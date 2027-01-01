import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { classifyProductionChange, deploymentAuthority, verifyLaunchMerge } from './production.mjs';
import { validateManifest } from './controller.mjs';
import { verifyGenerationRun } from './trust.mjs';

const start = Date.parse('2026-12-31T23:00:00Z');
const end = Date.parse('2027-01-01T01:00:00Z');
const sha = /^[a-f0-9]{40}$/;

function requireGate(condition, message) {
  if (!condition) throw new Error(message);
}

export function requireProtectedPR(rules) {
  requireGate(Array.isArray(rules) && rules.some(rule => rule.type === 'required_linear_history') &&
    rules.some(rule => rule.type === 'pull_request' && rule.parameters?.allowed_merge_methods?.includes('squash') &&
      rule.parameters.required_review_thread_resolution === true),
    'Protected main PR, conversation resolution and linear squash rules are required');
}

export function checkOwnerPR(repo, pr, reviews, { number, head, baseline, commit, now }) {
  requireGate(repo.default_branch === 'main' && repo.owner?.type === 'User' &&
    Number.isSafeInteger(repo.owner.id) && Number.isSafeInteger(repo.id) &&
    Number.isSafeInteger(number) && number > 0 && pr.number === number &&
    pr.head?.repo?.id === repo.id && pr.base?.repo?.id === repo.id &&
    pr.base.ref === 'main' && pr.head.sha === head && sha.test(head) && sha.test(baseline) &&
    pr.draft === false && pr.auto_merge == null, 'Wrong project, PR or reviewed head');

  // Read every page in chronological order. A superseded review cannot approve this SHA.
  const votes = new Map();
  for (const review of reviews) {
    if (['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(review.state)) {
      votes.set(review.user?.id, review);
    }
  }
  requireGate(![...votes.values()].some(review => review.state === 'CHANGES_REQUESTED'),
    'Resolve outstanding review requests first');
  const approved = [...votes.values()].some(review => review.state === 'APPROVED' &&
    review.commit_id === head && review.user?.type === 'User' && Number.isSafeInteger(review.user.id) &&
    review.user.id !== pr.user?.id && ['MEMBER', 'COLLABORATOR', 'OWNER'].includes(review.author_association));
  requireGate(approved, 'Missing independent approval of the pinned PR revision');

  if (commit === undefined) {
    requireGate(pr.state === 'open' && pr.merged === false && pr.base.sha === baseline &&
      pr.mergeable === true && pr.mergeable_state === 'clean', 'Promotion PR is not ready for owner review');
    return;
  }
  const merged = Date.parse(pr.merged_at);
  requireGate(sha.test(commit) && pr.state === 'closed' && pr.merged === true && pr.merge_commit_sha === commit &&
    pr.merged_by?.id === repo.owner.id && pr.merged_by.type === 'User',
    'Expected the owner to merge the pinned promotion PR');
  requireGate(merged >= start && merged <= now && now < end, 'Outside the approved New Year window');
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
  requireGate(site.build_settings?.repo_path === repository && ['main', 'v1'].includes(site.build_settings.repo_branch),
    'Netlify linked repository or production branch changed');
  requireGate(site.published_deploy.locked === true || site.build_settings.stop_builds === true,
    'Netlify publish lock or stopped builds not confirmed');
  requireGate(Array.isArray(deploys) && deploys.length > 0 && deploys.every(deploy =>
    ['ready', 'error', 'rejected', 'canceled', 'cancelled'].includes(deploy.state)),
    'Netlify production deploy queue is not clear');
}

const guard = '[context.production]\n  ignore = "exit 0"\n  command = "echo \'Netlify production is disabled for this source tree\' >&2; exit 1"';
export function validateNetlifyGuard(content) {
  const active = content.replace(/\r\n/g, '\n').split('\n').filter(line => !line.startsWith('#')).join('\n').trim();
  requireGate(active === guard, 'Netlify root production guard mismatch');
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

// Only GET calls. The owner, never this script, uses GitHub's protected squash button.
export async function checkOwnerLaunch(mergedCommit) {
  const env = process.env;
  const repository = env.GITHUB_REPOSITORY;
  requireGate(repository === 'byteprowler/byteprowler', 'Unexpected launch repository');
  const reviewed = env.BP_LAUNCH_MAIN_SHA;
  const approved = env.BP_V3_APPROVED_SHA;
  const head = env.BP_LAUNCH_PR_HEAD_SHA;
  const number = Number(env.BP_LAUNCH_PR);
  const current = mergedCommit ?? reviewed;
  requireGate([reviewed, approved, head, current].every(id => sha.test(id ?? '')) &&
    /^[1-9]\d*$/.test(env.BP_LAUNCH_PR ?? '') && Number.isSafeInteger(number) &&
    env.BP_NETLIFY_V1_GUARD_SHA === reviewed, 'Missing PR pins or Netlify attestation');
  requireGate(env.GITHUB_REF === 'refs/heads/main' && env.GITHUB_SHA === current &&
    git('rev-parse', 'HEAD') === current && env.GITHUB_RUN_ATTEMPT === '1',
    'Expected first run at reviewed main');
  if (mergedCommit) {
    requireGate(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && deploymentAuthority(env.BP_PRODUCTION_AUTHORITY) === 'launch',
      'Production launch authority required');
  } else {
    requireGate(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.BP_PRODUCTION_AUTHORITY === 'paused',
      'Manual preflight requires explicitly paused authority');
  }
  const api = path => JSON.parse(execFileSync('gh', ['api', '--method', 'GET', 'repos/' + repository + path],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 }));
  const repo = api('');
  const branch = api('/branches/main');
  requireGate(repo.owner?.type === 'User' && Number.isSafeInteger(repo.owner.id) &&
    String(repo.owner.id) === env.GITHUB_ACTOR_ID, 'Only the repository owner may run this check');
  requireGate(repo.full_name === repository && branch.protected === true &&
    branch.commit?.sha === current && api('/git/ref/heads/v3').object?.sha === approved,
    'Protected main or V3 changed');
  requireProtectedPR(api('/rules/branches/main?per_page=100'));
  const pr = api('/pulls/' + number);
  const reviews = [];
  for (let page = 1; ; page++) {
    requireGate(page <= 20, 'Review list too long');
    const batch = api('/pulls/' + number + '/reviews?per_page=100&page=' + page);
    requireGate(Array.isArray(batch), 'Reviews unavailable');
    reviews.push(...batch);
    if (batch.length < 100) break;
  }
  checkOwnerPR(repo, pr, reviews, { number, head, baseline: reviewed, commit: mergedCommit, now: Date.now() });
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url))));
  requireGate(classifyProductionChange(process.cwd(), manifest, env.BP_PRODUCTION_BASELINE_SHA, reviewed) !== 'application',
    'Reviewed main changed the deployed application');
  verifyLaunchMerge(process.cwd(), manifest, head, approved, reviewed);
  validateNetlifyGuard(git('show', reviewed + ':netlify.toml'));
  if (mergedCommit) {
    verifyLaunchMerge(process.cwd(), manifest, mergedCommit, approved, reviewed);
    requireGate(git('rev-parse', mergedCommit + '^{tree}') === git('rev-parse', head + '^{tree}'),
      'Squash tree differs from reviewed PR');
  }
  for (const [branch, commit, path] of [['main', reviewed, 'ci.yml'], ['v3', approved, 'generation-caller.yml']]) {
    try {
      const workflow = api('/actions/workflows/' + path);
      const runs = api('/actions/workflows/' + workflow.id + '/runs?branch=' + branch + '&head_sha=' + commit + '&event=push&per_page=1');
      const run = runs.workflow_runs?.[0];
      validateLaunchCI(repo, workflow, run, commit, branch);
      if (mergedCommit && branch === 'main') requireGate(run.run_attempt === 1, 'Original main CI required');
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
  requireGate(/^\d+\.\d+\.\d+$/.test(env.BP_VERCEL_CLI_VERSION ?? '') && (Number(env.BP_VERCEL_CLI_VERSION?.split('.')[0]) >= 66 ||
    Number(env.BP_VERCEL_CLI_VERSION?.split('.')[0]) === 65 && Number(env.BP_VERCEL_CLI_VERSION?.split('.')[1]) >= 8),
    'Reviewed Node 26-compatible Vercel CLI missing');
  requireGate(api('/branches/main').commit.sha === current &&
    api('/git/ref/heads/v3').object.sha === approved, 'Main or V3 changed during readback');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , operation, commit] = process.argv;
    if (operation === 'preflight' && !commit) await checkOwnerLaunch();
    else if (operation === 'verify' && sha.test(commit ?? '')) await checkOwnerLaunch(commit);
    else throw new Error('Expected preflight or verify with an exact commit');
    console.log('Owner PR checks passed. This check makes no Git or hosting updates.');
  } catch (error) {
    console.error(error.code || error.status ? 'Owner preflight unavailable' : error.message);
    process.exitCode = 1;
  }
}
