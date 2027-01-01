import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { requireProtectedPR, checkOwnerPR, validateLaunchCI, validateNetlify, validateNetlifyGuard } from './owner-launch.mjs';

const approved = 'a'.repeat(40);
const main = 'b'.repeat(40);
const head = 'c'.repeat(40);
const commit = 'd'.repeat(40);
const repo = { default_branch: 'main', owner: { id: 8, type: 'User' }, id: 11 };
const merged_at = '2026-12-31T23:00:00Z';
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

test('preflight reads the reviewed open PR at the main checkpoint, without a merge', () => {
  const open = { ...pr, state: 'open', merged: false, merged_by: null, mergeable: true, mergeable_state: 'clean' };
  const plan = { ...pinned, commit: undefined, now: Date.parse('2026-12-25T10:00:00Z') };
  assert.doesNotThrow(() => checkOwnerPR(repo, open, [review], plan));
  for (const override of [{ draft: true }, { base: { ...pr.base, sha: head } }, { mergeable_state: 'blocked' },
    { auto_merge: {} }, { mergeable: false }, { head: { ...pr.head, sha: commit } }]) {
    assert.throws(() => checkOwnerPR(repo, { ...open, ...override }, [review], plan));
  }
  assert.throws(() => checkOwnerPR(repo, open, [review], pinned));
});

test('launch requires the repository owner, current reviewed head, independent approval and exact main result', () => {
  assert.doesNotThrow(() => checkOwnerPR(repo, pr, [review], pinned));
  for (const override of [{ number: 8 }, { head: { ...pr.head, repo: { id: 5 } } }, { base: { ...pr.base, ref: 'other' } },
    { merge_commit_sha: main }, { merged_by: { id: 42 } }, { merged_by: { id: 8, type: 'Bot' } },
    { merged: false }, { merged_at: '2026-12-31T22:59:59Z' }, { merged_at: '2027-12-31T23:00:00Z' }]) {
    assert.throws(() => checkOwnerPR(repo, { ...pr, ...override }, [review], pinned));
  }
  for (const reviews of [[], [{ ...review, commit_id: approved }], [{ ...review, user: pr.user }],
    [{ ...review, author_association: 'NONE' }], [review, { ...review, state: 'DISMISSED' }],
    [review, { ...review, state: 'CHANGES_REQUESTED' }]]) {
    assert.throws(() => checkOwnerPR(repo, pr, reviews, pinned));
  }
  assert.throws(() => checkOwnerPR(repo, pr, [review], { ...pinned, now: Date.parse('2027-01-01T01:00:00Z') }));
  assert.throws(() => checkOwnerPR(repo, pr, [review], { ...pinned, now: NaN }));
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
  assert.match(deploy, /^on:\r?\n  workflow_dispatch:\r?\n\r?\npermissions:/m);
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
