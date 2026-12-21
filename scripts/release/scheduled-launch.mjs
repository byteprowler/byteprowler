import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { classifyProductionChange, deploymentAuthority, requireGitDeploymentDisabled } from './production.mjs';
import { planPromotion, validateManifest, verifySource } from './controller.mjs';
import { verifyGenerationRun } from './trust.mjs';

export const launchTag = 'byteprowler-v3-launch-2027';
export const launchCron = '0 23 31 12 *';
const start = Date.parse('2026-12-31T23:00:00Z');
const end = Date.parse('2027-01-01T01:00:00Z');
const sha = /^[a-f0-9]{40}$/;

function requireGate(condition, message) {
  if (!condition) throw new Error(message);
}

export function validateLaunch({ event, ref, cron, now, authority, approved, expectedMain, main, v3, marker, netlifyApproval }) {
  requireGate(event === 'schedule' && ref === 'refs/heads/main' && cron === launchCron, 'Scheduled main event required');
  requireGate(Number.isFinite(now) && now >= start && now < end, 'Launch outside the one-time 2026 release window');
  requireGate(deploymentAuthority(authority) === 'launch', 'Explicit launch authority missing');
  requireGate(sha.test(approved) && approved === v3, 'Approved V3 SHA must match current v3');
  requireGate(sha.test(expectedMain) && main === expectedMain, 'Reviewed main checkpoint changed');
  requireGate(!marker, 'Launch marker already exists; reconcile instead of repeating');
  requireGate(netlifyApproval === expectedMain, 'Netlify dashboard protection confirmation missing for this main SHA');
}

export function validateLaunchCI(repository, workflow, run, commit, branch) {
  requireGate(run?.status === 'completed' && run.head_sha === commit && run.run_attempt >= 1, 'Exact latest CI run is missing or incomplete');
  if (branch === 'v3') {
    requireGate(verifyGenerationRun(repository, run, branch, workflow) === commit, 'V3 CI provenance mismatch');
  } else {
    requireGate(repository.default_branch === 'main' && workflow.path === '.github/workflows/ci.yml' &&
      workflow.state === 'active' && Number.isSafeInteger(workflow.id) && run.workflow_id === workflow.id &&
      run.repository?.id === repository.id && run.head_repository?.id === repository.id &&
      run.event === 'push' && run.head_branch === 'main' && run.conclusion === 'success', 'Main CI provenance mismatch');
  }
}

export function validateNetlify(site, deploys, { siteId, deployment, source, repository }) {
  requireGate(site?.id === siteId && site.published_deploy?.id === deployment &&
    site.published_deploy?.commit_ref === source && site.published_deploy?.state === 'ready',
    'Netlify published V1 deployment changed');
  requireGate(site.build_settings?.repo_path === repository && site.build_settings?.repo_branch === 'main',
    'Netlify linked repository or production branch changed');
  requireGate(Array.isArray(deploys) && deploys.every(deploy =>
    ['ready', 'error', 'rejected', 'canceled', 'cancelled'].includes(deploy.state)),
    'Netlify production deploy queue is not clear');
}

export function launchPushArgs(commit, parent, approved, actualParents) {
  requireGate([commit, parent, approved].every(value => sha.test(value)) &&
    actualParents.length === 2 && actualParents[0] === parent && actualParents[1] === approved,
    'Created merge parents mismatch');
  return ['push', '--atomic', '--force-with-lease=refs/heads/main:' + parent,
    '--force-with-lease=refs/tags/' + launchTag + ':', 'origin', commit + ':refs/heads/main',
    commit + ':refs/tags/' + launchTag];
}

const guard = '[context.production]\n  ignore = "exit 0"\n  command = "echo \'Netlify production is disabled for this source tree\' >&2; exit 1"';
export function validateNetlifyGuard(content) {
  const active = content.replace(/\r\n/g, '\n').split('\n').filter(line => !line.startsWith('#')).join('\n').trim();
  requireGate(active === guard, 'Netlify root production guard mismatch');
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

async function main() {
  const env = process.env;
  const repository = env.GITHUB_REPOSITORY;
  requireGate(repository === 'byteprowler/byteprowler', 'Unexpected launch repository');
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
  const api = path => JSON.parse(execFileSync('gh', ['api', 'repos/' + repository + path],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 }));
  const remote = () => {
    const refs = git('ls-remote', 'origin', 'refs/heads/main', 'refs/heads/v3', 'refs/tags/' + launchTag);
    return Object.fromEntries(refs.split('\n').filter(Boolean).map(line => line.split('\t').reverse()));
  };
  const approved = env.BP_V3_APPROVED_SHA;
  const expectedMain = env.BP_LAUNCH_MAIN_SHA;
  const checkLaunch = () => {
    const refs = remote();
    validateLaunch({ event: env.GITHUB_EVENT_NAME, ref: env.GITHUB_REF, cron: event.schedule,
      now: Date.now(), authority: env.BP_PRODUCTION_AUTHORITY, approved, expectedMain,
      main: refs['refs/heads/main'], v3: refs['refs/heads/v3'], marker: refs['refs/tags/' + launchTag],
      netlifyApproval: env.BP_NETLIFY_V1_GUARD_SHA });
  };
  checkLaunch();
  requireGate(env.GITHUB_SHA === expectedMain && git('rev-parse', 'HEAD') === expectedMain, 'Scheduled checkout is not reviewed main');
  const repo = api('');
  requireGate(repo.default_branch === 'main' && repo.full_name === repository, 'Default branch mismatch');
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url))));
  requireGate(classifyProductionChange(process.cwd(), manifest, env.BP_PRODUCTION_BASELINE_SHA, expectedMain) !== 'application',
    'Main application differs from the deployed baseline');
  requireGitDeploymentDisabled(process.cwd(), expectedMain);
  validateNetlifyGuard(git('show', expectedMain + ':netlify.toml'));
  for (const [branch, commit, path] of [['main', expectedMain, 'ci.yml'], ['v3', approved, 'generation-caller.yml']]) {
    try {
      const workflow = api('/actions/workflows/' + path);
      const runs = api('/actions/workflows/' + workflow.id + '/runs?branch=' + branch + '&head_sha=' + commit + '&event=push&per_page=1');
      validateLaunchCI(repo, workflow, runs.workflow_runs?.[0], commit, branch);
    } catch {
      throw new Error('Required registered push CI gate failed for ' + branch);
    }
  }

  const siteId = env.BP_NETLIFY_SITE_ID;
  requireGate(/^[a-f0-9-]{36}$/.test(siteId ?? '') && env.BP_NETLIFY_READ_TOKEN &&
    /^[a-f0-9]{24}$/.test(env.BP_NETLIFY_V1_DEPLOYMENT ?? '') && sha.test(env.BP_NETLIFY_V1_SHA),
    'Netlify read-only verification configuration missing');
  const netlify = async path => {
    const res = await fetch('https://api.netlify.com/api/v1/sites/' + siteId + path, {
      headers: { Authorization: 'Bearer ' + env.BP_NETLIFY_READ_TOKEN }, redirect: 'error', signal: AbortSignal.timeout(15000),
    });
    requireGate(res.ok, 'Netlify readback unavailable');
    return res.json();
  };
  const site = await netlify('');
  const deployments = [];
  for (let page = 1; ; page++) {
    requireGate(page <= 50, 'Netlify deploy list exceeded verification limit');
    const batch = await netlify('/deploys?production=true&per_page=100&page=' + page);
    requireGate(Array.isArray(batch), 'Netlify deploy list invalid');
    deployments.push(...batch);
    if (batch.length < 100) break;
  }
  validateNetlify(site, deployments, { siteId, deployment: env.BP_NETLIFY_V1_DEPLOYMENT,
    source: env.BP_NETLIFY_V1_SHA, repository });
  const plan = planPromotion(process.cwd(), manifest, { sourceBranch: 'v3', commit: approved,
    tree: verifySource(process.cwd(), 'v3', approved), baseline: expectedMain });
  validateNetlifyGuard(git('show', plan.tree + ':netlify.toml'));
  requireGate(plan.parents.length === 2 && plan.parents[0] === expectedMain && plan.parents[1] === approved,
    'Expected exact two-parent merge');
  requireGate(/^\d+\.\d+\.\d+$/.test(env.BP_VERCEL_CLI_VERSION ?? '') && (Number(env.BP_VERCEL_CLI_VERSION?.split('.')[0]) >= 66 ||
    Number(env.BP_VERCEL_CLI_VERSION?.split('.')[0]) === 65 && Number(env.BP_VERCEL_CLI_VERSION?.split('.')[1]) >= 8),
    'Reviewed Node 26-compatible Vercel CLI missing');
  execFileSync(process.execPath, ['scripts/release/vercel-check.mjs', 'baseline'], { stdio: 'inherit' });
  checkLaunch();
  const commit = git('-c', 'user.name=ByteProwler release', '-c', 'user.email=release@users.noreply.github.com',
    'commit-tree', plan.tree, '-p', expectedMain, '-p', approved, '-m', 'Release ByteProwler V3 (edition 003)');
  const parents = git('rev-list', '--parents', '-n', '1', commit).split(' ').slice(1);
  // Exact leases plus verified first parent make main a fast-forward; tag must not exist.
  // Server-side atomic update prevents a successful merge without its durable marker.
  checkLaunch();
  try {
    git(...launchPushArgs(commit, expectedMain, approved, parents));
  } catch {
    throw new Error('Atomic launch publication rejected or ambiguous; verify main, marker and branch rules before retrying');
  }
  console.log('Scheduled launch merge and one-time marker published. Main push CI owns Vercel deployment.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    // Gate errors are fixed strings. Never print provider responses or child-process output.
    console.error(error.code || error.status ? 'Launch operation failed; reconcile main and marker before any retry.' : error.message);
    process.exitCode = 1;
  });
}
