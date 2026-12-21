import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { launchCron, launchTag, launchPushArgs, validateLaunch, validateLaunchCI, validateNetlify, validateNetlifyGuard } from './scheduled-launch.mjs';

const approved = 'a'.repeat(40);
const main = 'b'.repeat(40);
const valid = {
  event: 'schedule', ref: 'refs/heads/main', cron: launchCron,
  now: Date.parse('2026-12-31T23:00:00Z'), authority: 'launch',
  approved, v3: approved, expectedMain: main, main, netlifyApproval: main,
};
test('one-time schedule requires authorization, exact commits, window and absent durable marker', () => {
  assert.doesNotThrow(() => validateLaunch(valid));
  for (const patch of [
    { event: 'workflow_dispatch' }, { ref: 'refs/heads/v3' }, { cron: '0 0 * * *' },
    { now: Date.parse('2026-12-31T22:59:59Z') }, { now: Date.parse('2027-01-01T01:00:00Z') },
    { now: Date.parse('2027-12-31T23:00:00Z') }, { authority: 'paused' }, { authority: '' },
    { v3: main }, { main: approved }, { approved: '' }, { marker: approved }, { netlifyApproval: approved },
  ]) assert.throws(() => validateLaunch({ ...valid, ...patch }));
});

test('scheduled gate verifies registered CI identity and exact successful same-repository runs', () => {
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
  const site = { id: 'site', published_deploy: { id: 'v1', commit_ref: approved, state: 'ready' },
    build_settings: { repo_path: 'owner/repo', repo_branch: 'main' } };
  assert.doesNotThrow(() => validateNetlify(site, [{ state: 'ready' }], expected));
  assert.throws(() => validateNetlify(site, [{ state: 'building' }], expected), /queue/);
  assert.throws(() => validateNetlify(site, [{ state: 'enqueued' }], expected), /queue/);
  assert.throws(() => validateNetlify({ ...site, published_deploy: { id: 'new' } }, [], expected), /published/);
  assert.throws(() => validateNetlify({ ...site, build_settings: { repo_branch: 'v3' } }, [], expected));
  const guard = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8');
  assert.doesNotThrow(() => validateNetlifyGuard(guard));
  assert.throws(() => validateNetlifyGuard(guard.replace('exit 0', 'exit 1')));
});

test('atomic launch publication creates exact merge and marker once, rejects changed baseline and competing marker', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'bp-launch-'));
  const remote = join(cwd, 'remote');
  const local = join(cwd, 'local');
  mkdirSync(remote); mkdirSync(local);
  const git = (dir, ...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const g = (...args) => git(local, ...args);
  const commit = message => g('-c','user.name=test','-c','user.email=test@example.invalid','commit','--allow-empty','-m',message);
  try {
    git(remote, 'init', '--bare');
    g('init', '-b', 'main'); g('remote', 'add', 'origin', remote);
    commit('main'); const baseline = g('rev-parse','HEAD');
    g('push','origin','main');
    g('checkout','-b','v3'); writeFileSync(join(local,'app'),'v3'); g('add','app'); commit('v3');
    const source = g('rev-parse','HEAD'); const tree = g('rev-parse','HEAD^{tree}');
    const merge = g('-c','user.name=test','-c','user.email=test@example.invalid','commit-tree',tree,'-p',baseline,'-p',source,'-m','launch');
    const args = launchPushArgs(merge, baseline, source, [baseline, source]);
    assert.throws(() => launchPushArgs(merge, baseline, source, [source, baseline]));
    g('push','origin',source + ':refs/tags/' + launchTag);
    assert.throws(() => g(...args));
    assert.equal(git(remote,'rev-parse','refs/heads/main'), baseline);
    g('push','origin',':refs/tags/' + launchTag);
    g('checkout','main'); commit('changed main'); const changed = g('rev-parse','HEAD'); g('push','origin','main');
    assert.throws(() => g(...args));
    assert.equal(git(remote,'rev-parse','refs/heads/main'), changed);
    assert.throws(() => git(remote,'rev-parse','refs/tags/' + launchTag));
    // Reset only this disposable bare fixture to exercise the successful path.
    git(remote,'update-ref','refs/heads/main',baseline);
    g(...args);
    assert.equal(git(remote,'rev-parse','refs/heads/main'), merge);
    assert.equal(git(remote,'rev-parse','refs/tags/' + launchTag), merge);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});

test('workflow uses repository secret context and limits scheduled writes to the guarded job', () => {
  const control = readFileSync(new URL('../../.github/workflows/release-control.yml', import.meta.url), 'utf8');
  const deploy = readFileSync(new URL('../../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  for (const name of ['BP_PRODUCTION_AUTHORITY', 'BP_PRODUCTION_BASELINE_SHA', 'BP_PRODUCTION_BASELINE_DEPLOYMENT']) {
    for (const workflow of [control, deploy]) {
      assert.ok(workflow.includes('secrets.' + name));
      assert.ok(!workflow.includes('vars.' + name));
    }
  }
  assert.ok(control.includes("cron: '" + launchCron + "'"));
  assert.ok(control.includes("github.event_name == 'schedule'"));
  assert.ok(control.includes("github.event_name == 'workflow_dispatch'"));
  assert.ok(control.includes('if [[ -z "$BP_RELEASE_PUSH_TOKEN" ]]'));
  assert.ok(control.includes('token: ${{ secrets.BP_RELEASE_PUSH_TOKEN }}'));
  assert.ok(!control.includes('vercel deploy'));
});
