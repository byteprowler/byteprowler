import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { classifyProductionChange, authorizeProductionRun, deploymentAuthority, verifyMergedRelease } from './production.mjs';
import { validateManifest } from './controller.mjs';
import { verifyGenerationRun } from './trust.mjs';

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

export function checkWindow(env, now = Date.now()) {
  function utc(value) {
    const ms = Date.parse(value);
    requireGate(typeof value === 'string' && Number.isFinite(ms) &&
      new Date(ms).toISOString().replace('.000Z', 'Z') === value && value.endsWith('Z') &&
      value.length === 20, 'Expected UTC release bounds YYYY-MM-DDTHH:mm:ssZ');
    return ms;
  }
  const start = utc(env.BP_RELEASE_WINDOW_START);
  const end = utc(env.BP_RELEASE_WINDOW_END);
  requireGate(end > start && end - start <= 2 * 60 * 60 * 1000 &&
    Number.isFinite(now) && now >= start && now < end, 'Outside the approved release window');
  return start;
}

function ownerMerge(repo, pr, { number, head, baseline, commit, now }) {
  requireGate(repo.default_branch === 'main' && repo.owner?.type === 'User' &&
    Number.isSafeInteger(repo.owner.id) && Number.isSafeInteger(repo.id) &&
    Number.isSafeInteger(number) && number > 0 && pr.number === number &&
    pr.head?.repo?.id === repo.id && pr.base?.repo?.id === repo.id &&
    pr.base.ref === 'main' && pr.base.sha === baseline && pr.head.sha === head &&
    [head, baseline, commit].every(id => sha.test(id ?? '')) &&
    pr.draft === false && pr.auto_merge == null && Number.isSafeInteger(pr.user?.id),
    'Wrong project, PR or reviewed head');
  const merged = Date.parse(pr.merged_at);
  requireGate(pr.state === 'closed' && pr.merged === true && pr.merge_commit_sha === commit &&
    pr.merged_by?.id === repo.owner.id && pr.merged_by.type === 'User' &&
    Number.isFinite(merged) && merged <= now, 'Expected a completed owner squash of the pinned PR');
  return merged;
}

export function checkOwnerPR(repo, pr, reviews, pins, source) {
  const { head } = pins;
  const merged = ownerMerge(repo, pr, pins);
  const original = ownerMerge(repo, source.pr, source.pins);
  requireGate(source.pr.head.ref === 'v3' && source.pr.number !== pr.number &&
    source.pins.commit === pins.baseline && original <= merged,
    'Release PR must follow the pinned V3 merge');

  // Read every page in chronological order. A superseded review cannot approve this SHA.
  function latestVotes(entries) {
    const votes = new Map();
    for (const review of entries) {
      if (['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(review.state)) {
        votes.set(review.user?.id, review);
      }
    }
    requireGate(![...votes.values()].some(review => review.state === 'CHANGES_REQUESTED'),
      'Resolve outstanding review requests first');
    return [...votes.values()];
  }
  latestVotes(source.reviews);
  const votes = latestVotes(reviews);
  // The original squash can predate review. Require a separate review of
  // BOTH the application and this exact release PR before the owner squash.
  const attestation = 'Approve V3 ' + source.pins.head + ' ' + source.pins.commit;
  const approved = votes.some(review => review.state === 'APPROVED' &&
    review.commit_id === head && review.user?.type === 'User' && Number.isSafeInteger(review.user.id) &&
    ![repo.owner.id, pr.user.id, source.pr.user.id].includes(review.user.id) &&
    ['MEMBER', 'COLLABORATOR', 'OWNER'].includes(review.author_association) &&
    Date.parse(review.submitted_at) >= original && Date.parse(review.submitted_at) <= merged &&
    typeof review.body === 'string' && review.body.trim() === attestation);
  requireGate(approved, 'Missing independent approval of the pinned release head and V3 commits');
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

export function checkDispatch(event, env, current, mergedCommit) {
  const repository = env.GITHUB_REPOSITORY;
  requireGate(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && event.repository?.full_name === repository,
    'Manual owner dispatch required');
  authorizeProductionRun(event, env, current);
  if (mergedCommit !== undefined) {
    requireGate(mergedCommit === current && deploymentAuthority(env.BP_PRODUCTION_AUTHORITY) === 'launch',
      'Production launch authority and exact release SHA required');

    requireGate(event.inputs?.approval === [current, env.BP_RELEASE_WINDOW_START, env.BP_RELEASE_WINDOW_END].join(' '),
      'The owner must confirm this exact release commit and window');
  } else {
    requireGate(env.BP_PRODUCTION_AUTHORITY === 'paused' && event.inputs?.operation === 'owner-preflight', 'Expected an owner preflight');
  }
  return checkWindow(env);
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
  const merge = env.BP_LAUNCH_MERGE_SHA;
  const current = env.BP_RELEASE_SHA;
  const releaseHead = env.BP_RELEASE_PR_HEAD_SHA;
  const releaseNumber = Number(env.BP_RELEASE_PR);
  requireGate([reviewed, approved, head, merge, releaseHead, current].every(id => sha.test(id ?? '')) &&
    head === approved && [env.BP_LAUNCH_PR, env.BP_RELEASE_PR].every(pin => /^[1-9]\d*$/.test(pin ?? '')) &&
    Number.isSafeInteger(number) && Number.isSafeInteger(releaseNumber) &&
    env.BP_NETLIFY_V1_GUARD_SHA === current && git('rev-parse', 'HEAD') === current &&
    env.GITHUB_SHA === current, 'Missing or mismatched release pins or Netlify attestation');
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
  const start = checkDispatch(event, env, current, mergedCommit);
  const api = path => JSON.parse(execFileSync('gh', ['api', '--method', 'GET', 'repos/' + repository + path],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 }));
  const repo = api('');
  requireGate(repo.id === event.repository.id && /^[1-9]\d*$/.test(env.GITHUB_RUN_ID ?? ''),
    'Wrong owner dispatch identity');
  const run = api('/actions/runs/' + env.GITHUB_RUN_ID);
  requireGate(run.event === 'workflow_dispatch' && run.actor?.id === repo.owner?.id &&
    run.head_sha === current && run.run_attempt === 1 &&
    run.repository?.id === repo.id && run.head_branch === 'main' &&
    Date.parse(run.created_at) >= start && Date.parse(run.created_at) <= Date.now(),
    'Owner must dispatch during the release window');
  const branch = api('/branches/main');
  requireGate(repo.owner?.type === 'User' && Number.isSafeInteger(repo.owner.id) &&
    String(repo.owner.id) === env.GITHUB_ACTOR_ID, 'Only the repository owner may run this check');
  requireGate(repo.full_name === repository && branch.protected === true &&
    branch.commit?.sha === current && api('/git/ref/heads/v3').object?.sha === approved,
    'Protected main or V3 changed');
  requireProtectedPR(api('/rules/branches/main?per_page=100'));
  const original = api('/pulls/' + number);
  const pr = api('/pulls/' + releaseNumber);
  function reviewsFor(prNumber) {
    const reviews = [];
    for (let page = 1; ; page++) {
      requireGate(page <= 20, 'Review list too long');
      const batch = api('/pulls/' + prNumber + '/reviews?per_page=100&page=' + page);
      requireGate(Array.isArray(batch), 'Reviews unavailable');
      reviews.push(...batch);
      if (batch.length < 100) return reviews;
    }
  }
  const sourceReviews = reviewsFor(number);
  const reviews = reviewsFor(releaseNumber);
  const now = Date.now();
  checkOwnerPR(repo, pr, reviews,
    { number: releaseNumber, head: releaseHead, baseline: merge, commit: current, now },
    { pr: original, reviews: sourceReviews, pins: { number, head, baseline: reviewed, commit: merge, now } });
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url))));
  requireGate(classifyProductionChange(process.cwd(), manifest, env.BP_PRODUCTION_BASELINE_SHA, reviewed) !== 'application',
    'Reviewed main changed the deployed application');
  verifyMergedRelease(process.cwd(), { reviewed, approved, merge, releaseHead, current });
  validateNetlifyGuard(git('show', current + ':netlify.toml'));
  for (const [branch, commit, path] of [
    ['main', reviewed, 'ci.yml'], ['v3', approved, 'generation-caller.yml'],
    ['main', merge, 'ci.yml'], ['main', current, 'ci.yml'],
  ]) {
    try {
      const workflow = api('/actions/workflows/' + path);
      const runs = api('/actions/workflows/' + workflow.id + '/runs?branch=' + branch + '&head_sha=' + commit + '&event=push&per_page=1');
      const run = runs.workflow_runs?.[0];
      validateLaunchCI(repo, workflow, run, commit, branch);
      if (branch === 'main' && commit !== reviewed) requireGate(run.run_attempt === 1, 'Original main CI required');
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
  checkWindow(env);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , operation, commit] = process.argv;
    if (operation === 'window') checkWindow(process.env);
    else if (operation === 'preflight' && !commit) await checkOwnerLaunch();
    else if (operation === 'verify' && sha.test(commit ?? '')) await checkOwnerLaunch(commit);
    else throw new Error('Expected preflight or verify with an exact commit');
    if (operation !== 'window') console.log('Owner PR checks passed. This check makes no Git or hosting updates.');
  } catch (error) {
    console.error(error.code || error.status ? 'Owner preflight unavailable' : error.message);
    process.exitCode = 1;
  }
}
