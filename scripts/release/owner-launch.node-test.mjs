import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { requireProtectedPR, checkOwnerLaunch, checkWindow, checkDispatch, checkOwnerPR, validateLaunchCI, validateNetlify, validateNetlifyGuard } from './owner-launch.mjs';

const approved = 'a'.repeat(40);
const main = 'b'.repeat(40);
const head = 'c'.repeat(40);
const commit = 'd'.repeat(40);
const repo = { default_branch: 'main', owner: { id: 8, type: 'User' }, id: 11 };
const merged_at = '2027-01-10T12:00:00Z';
const pinned = { number: 9, head, baseline: main, commit, now: Date.parse(merged_at) };
const pr = {
  number: 9, head: { repo, sha: head }, base: { repo, ref: 'main', sha: main },
  user: { id: 7 }, state: 'closed', draft: false, merged: true, merged_by: repo.owner,
  merged_at, merge_commit_sha: commit, auto_merge: null,
};
const review = { state: 'APPROVED', commit_id: head, user: { id: 6, type: 'User' }, author_association: 'COLLABORATOR' };

test('effective main rules must retain the protected owner path', () => {
  const linear = { type: 'required_linear_history' };
  const protection = { type: 'pull_request', parameters: {
    allowed_merge_methods: ['squash', 'rebase'], required_review_thread_resolution: true,
  } };
  assert.doesNotThrow(() => requireProtectedPR([linear, protection]));
  for (const rules of [null, [], [linear], [protection], [linear, { ...protection, parameters: {} }]]) {
    assert.throws(() => requireProtectedPR(rules));
  }
});

const source = {
  pins: { number: 5, head: approved, baseline: 'e'.repeat(40), commit: main, now: pinned.now },
  pr: { ...pr, number: 5, head: { repo, sha: approved, ref: 'v3' },
    base: { ...pr.base, sha: 'e'.repeat(40) }, merge_commit_sha: main, merged_at: '2027-01-01T21:30:45Z' },
  reviews: [],
};
const independent = { ...review, submitted_at: '2027-01-09T14:00:00Z', body: 'Approve V3 ' + approved + ' ' + main };
const bounds = { BP_RELEASE_WINDOW_START: '2027-02-02T15:00:00Z', BP_RELEASE_WINDOW_END: '2027-02-02T17:00:00Z' };
const instant = Date.parse(bounds.BP_RELEASE_WINDOW_START);

test('explicit UTC window is required, bounded, start-inclusive and end-exclusive', () => {
  assert.equal(checkWindow(bounds, instant), instant);
  assert.equal(checkWindow(bounds, instant + 7199999), instant);
  for (const now of [instant - 1, instant + 7200000, instant + 7200001, NaN]) {
    assert.throws(() => checkWindow(bounds, now));
  }
  for (const end of [undefined, '', '2027-02-30T16:00:00Z', '2027-02-02T16:00:00+00:00',
    '2027-02-02T15:00:00Z', '2027-02-02T14:00:00Z', '2027-02-02T17:00:01Z']) {
    assert.throws(() => checkWindow({ ...bounds, BP_RELEASE_WINDOW_END: end }, instant));
  }
  assert.throws(() => checkWindow({}, instant));
});

test('only fresh owner dispatch can approve the exact commit and configured window, with separate paused preflight', t => {
  t.mock.method(Date, 'now', () => instant);
  const repository = { ...repo, full_name: 'owner/repo' };
  const env = { ...bounds, GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_RUN_ATTEMPT: '1',
    GITHUB_ACTOR_ID: String(repo.owner.id), GITHUB_REF: 'refs/heads/main', GITHUB_SHA: commit,
    GITHUB_REPOSITORY: repository.full_name, BP_PRODUCTION_AUTHORITY: 'launch' };
  const event = { ref: env.GITHUB_REF, repository, sender: repo.owner,
    inputs: { approval: [commit, bounds.BP_RELEASE_WINDOW_START, bounds.BP_RELEASE_WINDOW_END].join(' ') } };
  const paused = { ...env, BP_PRODUCTION_AUTHORITY: 'paused' };
  const plan = { ...event, inputs: { operation: 'owner-preflight' } };
  assert.equal(checkDispatch(plan, paused, commit), instant);
  assert.equal(checkDispatch(event, env, commit, commit), instant);
  assert.throws(() => checkDispatch(plan, env, commit));
  assert.throws(() => checkDispatch(event, paused, commit, commit));
  assert.throws(() => checkDispatch(event, env, commit, main));
  for (const change of [{ GITHUB_ACTOR_ID: '77' }, { GITHUB_SHA: head }, { GITHUB_RUN_ATTEMPT: '2' },
    { GITHUB_REF: 'refs/heads/v3' }, { GITHUB_EVENT_NAME: 'push' }, { BP_RELEASE_WINDOW_END: '2027-02-02T16:00:00Z' }]) {
    assert.throws(() => checkDispatch(event, { ...env, ...change }, commit, commit));
  }
  for (const change of [{ sender: { id: 6, type: 'User' } }, { sender: { ...repo.owner, type: 'Bot' } }]) {
    assert.throws(() => checkDispatch({ ...event, ...change }, env, commit, commit));
    assert.throws(() => checkDispatch({ ...plan, ...change }, paused, commit));
  }
  for (const approval of ['', undefined, event.inputs.approval.replace(commit, main)]) {
    assert.throws(() => checkDispatch({ ...event, inputs: { approval } }, env, commit, commit));
  }
  t.mock.method(Date, 'now', () => instant + 7200000);
  assert.throws(() => checkDispatch(plan, paused, commit));
  assert.throws(() => checkDispatch(event, env, commit, commit));
});

test('already merged owner squashes can be verified during a later window with an independent release review', () => {
  checkWindow(bounds, instant);
  const pins = { ...pinned, now: instant };
  const verify = (release, original) => checkOwnerPR(repo, release, [independent], pins, original);
  assert.doesNotThrow(() => verify(pr, source));
  for (const change of [{ number: 8 }, { head: { ...pr.head, repo: { id: 5 } } }, { base: { ...pr.base, ref: 'other' } },
    { merge_commit_sha: main }, { merged_by: { id: 42 } }, { merged_by: { id: 8, type: 'Bot' } },
    { merged: false }, { draft: true }, { auto_merge: {} }, { state: 'open' }, { merged_at: 'invalid' },
    { merged_at: '2027-02-03T00:00:00Z' }]) {
    assert.throws(() => verify({ ...pr, ...change }, source));
    assert.throws(() => verify(pr, { ...source, pr: { ...source.pr, ...change, merge_commit_sha: approved } }));
  }
  for (const patch of [{ head: approved }, { baseline: approved }, { commit: main }, { commit: undefined }, { now: NaN }]) {
    assert.throws(() => checkOwnerPR(repo, pr, [independent], { ...pins, ...patch }, source));
  }
  for (const patch of [{ head }, { baseline: commit }, { commit }]) {
    assert.throws(() => verify(pr, { ...source, pins: { ...source.pins, ...patch } }));
  }
  assert.throws(() => verify(pr, { ...source, pr: { ...source.pr, merged_by: { id: 42 } } }));
  assert.throws(() => verify(pr, { ...source, reviews: [{ ...review, state: 'CHANGES_REQUESTED' }] }));
});

test('approval must independently cover both the V3 pins and the exact final release PR head', () => {
  for (const votes of [[], [review], [{ ...independent, commit_id: approved }], [{ ...independent, user: pr.user }],
    [{ ...independent, user: repo.owner }], [{ ...independent, author_association: 'NONE' }],
    [{ ...independent, body: 'Approve V3 ' + head + ' ' + main }], [{ ...independent, submitted_at: '2027-02-02T00:00:00Z' }],
    [independent, { ...review, state: 'DISMISSED' }], [independent, { ...review, state: 'CHANGES_REQUESTED' }]]) {
    assert.throws(() => checkOwnerPR(repo, pr, votes, pinned, source));
  }
});

test('merged V3 preflight and launch read back GitHub and V1 and refuse drift or expiry mid-check', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'v3-dispatch-'));
  const originalEnv = process.env;
  const repository = 'byteprowler/byteprowler';
  const project = { ...repo, full_name: repository };
  const event = { ref: 'refs/heads/main', sender: repo.owner, repository: project,
    inputs: { operation: 'owner-preflight' } };
  const eventPath = join(folder, 'event.json');
  const env = { ...bounds, GITHUB_REPOSITORY: repository, GITHUB_RUN_ID: '42',
    GITHUB_ACTOR_ID: String(repo.owner.id), GITHUB_EVENT_PATH: eventPath, GITHUB_RUN_ATTEMPT: '1',
    GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REF: event.ref, GITHUB_SHA: commit,
    BP_PRODUCTION_AUTHORITY: 'paused', BP_PRODUCTION_BASELINE_SHA: source.pins.baseline,
    BP_LAUNCH_MAIN_SHA: source.pins.baseline, BP_LAUNCH_PR: '5', BP_LAUNCH_PR_HEAD_SHA: approved,
    BP_V3_APPROVED_SHA: approved, BP_LAUNCH_MERGE_SHA: main, BP_RELEASE_PR: '9',
    BP_RELEASE_PR_HEAD_SHA: head, BP_RELEASE_SHA: commit, BP_NETLIFY_V1_GUARD_SHA: commit,
    BP_NETLIFY_SITE_ID: 'a'.repeat(36), BP_NETLIFY_V1_DEPLOYMENT: 'b'.repeat(24),
    BP_NETLIFY_V1_SHA: 'f'.repeat(40), BP_NETLIFY_READ_TOKEN: 'fixture', BP_VERCEL_CLI_VERSION: '65.8.0' };
  const site = { id: env.BP_NETLIFY_SITE_ID, published_deploy: { id: env.BP_NETLIFY_V1_DEPLOYMENT,
    commit_ref: env.BP_NETLIFY_V1_SHA, state: 'ready', locked: true },
    build_settings: { repo_path: repository, repo_branch: 'main' } };
  const run = { actor: repo.owner, repository: project, event: 'workflow_dispatch', head_sha: commit,
    run_attempt: 1, head_branch: 'main', created_at: bounds.BP_RELEASE_WINDOW_START };
  const responses = {
    '': project, '/actions/runs/42': run,
    '/branches/main': { protected: true, commit: { sha: commit } },
    '/git/ref/heads/v3': { object: { sha: approved } },
    '/rules/branches/main': [{ type: 'required_linear_history' }, { type: 'pull_request',
      parameters: { allowed_merge_methods: ['squash'], required_review_thread_resolution: true } }],
    '/pulls/5': source.pr, '/pulls/9': pr, '/pulls/5/reviews': [], '/pulls/9/reviews': [independent],
  };
  const checks = new Set();
  let clock = instant;
  let expire = false;
  function github(endpoint) {
    const [path, query] = endpoint.split('?');
    if (Object.hasOwn(responses, path)) return responses[path];
    if (path === '/actions/workflows/ci.yml' || path === '/actions/workflows/generation-caller.yml') {
      return { id: 12, path: '.github/workflows/' + path.split('/').pop(), state: 'active' };
    }
    if (path === '/actions/workflows/12/runs') {
      const params = new URLSearchParams(query);
      const id = params.get('head_sha');
      checks.add(id);
      return { workflow_runs: [{ repository: project, head_repository: project, head_sha: id,
        head_branch: params.get('branch'), event: 'push', workflow_id: 12, status: 'completed',
        conclusion: 'success', run_attempt: 1 }] };
    }
    assert.fail('Unexpected GitHub request ' + path);
  }
  const git = args => {
    const [verb, ref] = args;
    if (verb === 'show' && ref.endsWith(':netlify.toml')) return readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8');
    if (verb === 'show' && ref.endsWith(':vercel.json')) return '{"git":{"deploymentEnabled":false}}';
    if (verb === 'rev-parse' && ref.endsWith(':.github/workflows/generation-caller.yml')) return '499bb78029900b711762651b1e71f3af5277641b';
    if (verb === 'rev-parse' && ref === 'HEAD') return commit;
    if (verb === 'rev-parse' && ref === 'refs/remotes/origin/v3') return approved;
    if (verb === 'rev-parse' && ref.endsWith('^{tree}')) return [main, approved].includes(ref.slice(0,40)) ? approved : head;
    if (verb === 'rev-list') return args.at(-1) === main ? main + ' ' + source.pins.baseline : commit + ' ' + main;
    if (verb === 'merge-base') return '';
    if (verb === 'diff') return args.includes(commit) ? 'scripts/release/owner-launch.mjs\0' : '';
    assert.fail('Unexpected Git command ' + verb);
  };
  try {
    t.mock.method(Date, 'now', () => clock);
    t.mock.method(childProcess, 'execFileSync', (command, args) => {
      if (command === 'git') return git(args);
      assert.equal(command, 'gh');
      assert.deepEqual(args.slice(0, 3), ['api', '--method', 'GET']);
      return JSON.stringify(github(args[3].slice(('repos/' + repository).length)));
    });
    syncBuiltinESMExports();
    t.mock.method(globalThis, 'fetch', async url => {
      assert.ok(url.startsWith('https://api.netlify.com/api/v1/sites/' + site.id));
      if (expire) clock = instant + 7200000;
      return Response.json(url.includes('/deploys?') ? [{ state: 'ready' }] : site);
    });
    process.env = { ...env };
    writeFileSync(eventPath, JSON.stringify(event));
    await checkOwnerLaunch();
    assert.deepEqual(checks, new Set([approved, source.pins.baseline, main, commit]));
    for (const key of ['BP_LAUNCH_MERGE_SHA', 'BP_RELEASE_SHA', 'BP_RELEASE_PR_HEAD_SHA',
      'BP_V3_APPROVED_SHA', 'BP_NETLIFY_V1_GUARD_SHA', 'BP_LAUNCH_PR_HEAD_SHA']) {
      process.env[key] = '1'.repeat(40);
      await assert.rejects(checkOwnerLaunch());
      process.env[key] = env[key];
    }
    run.actor = { id: 99 };
    await assert.rejects(checkOwnerLaunch(), /dispatch/);
    run.actor = repo.owner;
    run.created_at = '2027-02-02T14:59:59Z';
    await assert.rejects(checkOwnerLaunch(), /dispatch/);
    run.created_at = bounds.BP_RELEASE_WINDOW_START;
    responses['/branches/main'].protected = false;
    await assert.rejects(checkOwnerLaunch(), /Protected/);
    responses['/branches/main'].protected = true;
    site.published_deploy.locked = false;
    await assert.rejects(checkOwnerLaunch(), /lock/);
    site.published_deploy.locked = true;
    process.env.BP_PRODUCTION_AUTHORITY = 'launch';
    writeFileSync(eventPath, JSON.stringify({ ...event, inputs: {
      approval: [commit, bounds.BP_RELEASE_WINDOW_START, bounds.BP_RELEASE_WINDOW_END].join(' ') } }));
    await checkOwnerLaunch(commit);
    expire = true;
    await assert.rejects(checkOwnerLaunch(commit), /window/);
  } finally {
    process.env = originalEnv;
    t.mock.restoreAll();
    syncBuiltinESMExports();
    rmSync(folder, { recursive: true, force: true });
  }
});

test('owner merge gate verifies registered CI identity and exact successful same-repository runs', () => {
  const repo = { id: 1, default_branch: 'main' };
  for (const [branch, commit, path] of [['main', main, 'ci.yml'], ['v3', approved, 'generation-caller.yml']]) {
    const workflow = { id: 2, path: '.github/workflows/' + path, state: 'active' };
    const run = { workflow_id: 2, repository: { id: 1 }, head_repository: { id: 1 },
      event: 'push', status: 'completed', conclusion: 'success', run_attempt: 1, head_sha: commit, head_branch: branch };
    assert.doesNotThrow(() => validateLaunchCI(repo, workflow, run, commit, branch));
    for (const patch of [{ workflow_id: 3 }, { head_sha: 'c'.repeat(40) }, { event: 'pull_request' },
      { status: 'queued' }, { conclusion: 'failure' }, { head_repository: { id: 7 } }]) {
      assert.throws(() => validateLaunchCI(repo, workflow, { ...run, ...patch }, commit, branch));
    }
  }
});

test('Netlify gate requires exact published V1, repository, production branch, clear queue and root guard', () => {
  const expected = { siteId: 'site', deployment: 'v1', source: approved, repository: 'owner/repo' };
  const site = { id: 'site', published_deploy: { id: 'v1', commit_ref: approved, state: 'ready', locked: true },
    build_settings: { repo_path: 'owner/repo', repo_branch: 'main' } };
  assert.doesNotThrow(() => validateNetlify(site, [{ state: 'ready' }], expected));
  assert.throws(() => validateNetlify(site, [{ state: 'building' }], expected), /queue/);
  assert.throws(() => validateNetlify(site, [{ state: 'enqueued' }], expected), /queue/);
  assert.throws(() => validateNetlify({ ...site, published_deploy: { id: 'new' } }, [], expected), /published/);
  assert.throws(() => validateNetlify({ ...site, build_settings: { repo_branch: 'v3' } }, [], expected));
  for (const locked of [undefined, false, 'true']) {
    assert.throws(() => validateNetlify({ ...site, published_deploy: { ...site.published_deploy, locked } }, [], expected), /lock/);
  }
  assert.doesNotThrow(() => validateNetlify({ ...site, published_deploy: { ...site.published_deploy, locked: false },
    build_settings: { ...site.build_settings, repo_branch: 'v1', stop_builds: true } }, [{ state: 'ready' }], expected));
  assert.throws(() => validateNetlify(site, [], expected), /queue/);
  const guard = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8');
  assert.doesNotThrow(() => validateNetlifyGuard(guard));
  assert.throws(() => validateNetlifyGuard(guard.replace('exit 0', 'exit 1')));
});

test('control is read-only; only explicit owner dispatch can start production and production requires owner gates', () => {
  const workflow = name => readFileSync(new URL('../../.github/workflows/' + name + '.yml', import.meta.url), 'utf8');
  const control = workflow('release-control');
  const deploy = workflow('deploy');
  const gate = readFileSync(new URL('./production-gate.mjs', import.meta.url), 'utf8');
  const owner = readFileSync(new URL('./owner-launch.mjs', import.meta.url), 'utf8');
  for (const name of ['BP_PRODUCTION_AUTHORITY','BP_PRODUCTION_BASELINE_SHA','BP_PRODUCTION_BASELINE_DEPLOYMENT']) {
    for (const body of [control, deploy]) {
      assert.ok(body.includes('secrets.' + name));
      assert.ok(!body.includes('vars.' + name));
    }
  }
  assert.match(control, /workflow_dispatch:/);
  assert.match(control, /owner-launch.mjs preflight/);
  assert.doesNotMatch(control + deploy + owner, /contents: write|persist-credentials: true|--force-with-lease|commit-tree|BP_RELEASE_.*TOKEN/);
  assert.doesNotMatch(control, /schedule:|cron:|vercel (deploy|promote)|git push/);
  assert.match(deploy, /^on:\r?\n  workflow_dispatch:\r?\n    inputs:\r?\n      approval:/m);
  for (const key of ['BP_LAUNCH_MERGE_SHA', 'BP_RELEASE_PR', 'BP_RELEASE_PR_HEAD_SHA', 'BP_RELEASE_SHA',
    'BP_RELEASE_WINDOW_START', 'BP_RELEASE_WINDOW_END']) {
    const binding = key + ': ${{ vars.' + key + ' }}';
    assert.equal(control.split(binding).length - 1, 1);
    assert.equal(deploy.split(binding).length - 1, 2);
  }
  assert.match(deploy, /owner-launch.mjs" window/);
  assert.doesNotMatch(deploy, /workflow_run:|^  (push|schedule|workflow_call|repository_dispatch):/m);
  assert.match(deploy, /github\.event\.sender\.id == github\.event\.repository\.owner\.id/);
  assert.match(gate, /authorizeProductionRun\(event, process\.env, main\)/);
  assert.match(owner, /GITHUB_EVENT_NAME === 'workflow_dispatch'/);
  assert.match(owner, /String\(repo\.owner\.id\) === env\.GITHUB_ACTOR_ID/);
  assert.match(deploy, /pull-requests: read/);
  assert.match(gate, /await checkOwnerLaunch\(commit\)/);
  assert.match(owner, /run\.run_attempt === 1/);
  assert.match(gate, /'deploy=' \+ launch/);
  assert.equal(deploy.match(/^          check_launch$/gm)?.length, 3);
  assert.ok(deploy.indexOf('node "$check" staged') < deploy.indexOf('vercel promote'));
  assert.ok(deploy.indexOf('vercel promote') < deploy.indexOf('node "$check" live'));
  assert.match(deploy, /--prebuilt --prod --skip-domain/);
});
