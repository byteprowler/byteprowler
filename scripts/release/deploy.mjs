import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { assertEligible, verifyDeployment, verifyVercelArtifact, vercelProductionReader } from './production.mjs';

const domain = 'byteprowler.vercel.app';
const paths = ['/', '/projects', '/privacy', '/google1ab91fb4cfeffaae.html'];

// A runner lock serializes promotions. Read both moving refs again after slow work.
export async function publish(env, { main, api, cli, build, health = verifyDeployment }) {
  assertEligible(env);
  const { VERCEL_PROJECT_ID: projectId, GITHUB_SHA: sourceCommit } = env;
  const reader = vercelProductionReader(api, domain);
  const checkpoint = await reader.alias();
  if (checkpoint.projectId !== projectId || !/^dpl_[a-zA-Z0-9]+$/.test(checkpoint.deploymentId)) {
    throw new Error('Production alias does not identify the configured V3 project');
  }

  async function checkMain() {
    const branch = await main();
    if (branch?.protected !== true || branch.commit?.sha !== sourceCommit) {
      throw new Error('Protected main changed or could not be confirmed');
    }
  }

  async function checkCandidate() {
    const alias = await reader.alias();
    if (alias.projectId !== projectId || alias.deploymentId !== checkpoint.deploymentId) {
      throw new Error('Production changed during the build; reconcile before retrying');
    }
    await checkMain();
  }

  await checkMain();
  const digest = build();
  if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('Invalid build digest');
  const operation = 'gha-' + env.GITHUB_RUN_ID + '-' + env.GITHUB_RUN_ATTEMPT;
  await checkCandidate();
  const url = cli('deploy', '--prebuilt', '--prod', '--skip-domain',
    '--meta', 'bpSourceCommit=' + sourceCommit, '--meta', 'bpArtifactDigest=' + digest,
    '--meta', 'bpOperation=' + operation);
  if (!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(url)) throw new Error('Unexpected staging URL');
  const expected = { projectId, sourceCommit, digest, operation };
  const staged = verifyVercelArtifact(await reader.deployment(new URL(url).hostname), expected);
  if (staged.origin !== url) throw new Error('Staged origin mismatch');
  console.log('Checking staged deployment ' + staged.id + ' for ' + sourceCommit);
  await health(staged.origin, paths);

  await checkCandidate();
  cli('promote', staged.id, '--yes');
  const live = await reader.alias();
  if (live.projectId !== projectId || live.deploymentId !== staged.id) {
    throw new Error('Vercel promotion needs reconciliation: live deployment differs');
  }
  await health('https://' + domain, paths);
}

async function get(url, token) {
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token }, redirect: 'error', signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Provider readback failed (HTTP ' + response.status + ')');
  return response.json();
}

function run() {
  const env = process.env;
  const { VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID, GH_TOKEN } = env;
  // Keep the GitHub read token out of Vercel and its build subprocesses.
  const cliEnv = { ...env };
  delete cliEnv.GH_TOKEN;
  const call = (file, args) => execFileSync(file, args, {
    encoding: 'utf8', stdio: 'pipe', env: cliEnv, maxBuffer: 32 * 1024 * 1024,
  }).trim();
  const cli = (...args) => {
    console.log('Vercel: ' + args[0]);
    return call('vercel', args);
  };
  if (call('git', ['rev-parse', 'HEAD']) !== env.GITHUB_SHA) throw new Error('Wrong checkout SHA');
  return publish(env, {
    main: () => get('https://api.github.com/repos/' + env.GITHUB_REPOSITORY + '/branches/main', GH_TOKEN),
    api: path => {
      const endpoint = new URL(path, 'https://api.vercel.com');
      if (VERCEL_ORG_ID.startsWith('team_')) endpoint.searchParams.set('teamId', VERCEL_ORG_ID);
      return get(endpoint, VERCEL_TOKEN);
    },
    cli,
    build() {
      cli('pull', '--yes', '--environment=production');
      const link = JSON.parse(readFileSync('.vercel/project.json', 'utf8'));
      if (link.projectId !== VERCEL_PROJECT_ID || link.orgId !== VERCEL_ORG_ID) {
        throw new Error('Unexpected Vercel project link');
      }
      cli('build', '--prod');
      // Stream the exact prebuilt directory without buffering an archive in memory.
      const result = call('bash', ['-o', 'pipefail', '-c',
        'tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf - -C .vercel output | sha256sum']);
      return result.split(' ')[0];
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await run();
    console.log('Production alias and V3 routes verified.');
  } catch (error) {
    // CLI output and build errors may contain production settings.
    console.error(error.code || error.status || error.stderr ? 'Vercel command failed. Check the run and deployment before retrying.' : error.message);
    process.exitCode = 1;
  }
}
