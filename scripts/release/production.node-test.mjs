import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertEligible, verifyVercelArtifact, vercelProductionReader, verifyDeployment } from './production.mjs';
import { publish } from './deploy.mjs';

const commit = 'a'.repeat(40);
const expected = { projectId: 'prj_portfolio', sourceCommit: commit, digest: 'c'.repeat(64), operation: 'gha-1-1' };
const deployment = {
  id: 'dpl_approved', projectId: expected.projectId, readyState: 'READY', target: 'production',
  url: 'approved.vercel.app',
  meta: { bpSourceCommit: commit, bpArtifactDigest: expected.digest, bpOperation: expected.operation },
};

test('staged Vercel identity binds project, environment, commit, artifact and operation', async () => {
  const reader = vercelProductionReader(async path => {
    assert.equal(path, '/v13/deployments/dpl_approved');
    return deployment;
  }, 'byteprowler.vercel.app');
  assert.equal(verifyVercelArtifact(await reader.deployment(deployment.id), expected).origin, 'https://approved.vercel.app');
  assert.throws(() => reader.deployment('https://untrusted.invalid/page'));
  for (const patch of [{ projectId: 'prj_other' }, { target: null }, { readyState: 'ERROR' },
    { meta: { ...deployment.meta, bpArtifactDigest: 'd'.repeat(64) } },
    { meta: { ...deployment.meta, bpSourceCommit: 'b'.repeat(40) } },
    { meta: { ...deployment.meta, bpOperation: 'gha-2-1' } }]) {
    assert.throws(() => verifyVercelArtifact({ ...deployment, ...patch }, expected), /identity/);
  }
});

test('health verification rejects redirects, wrong artifact identity and invalid verification content', async () => {
  const origin = 'https://portfolio.example.invalid';
  const asset = '/google1ab91fb4cfeffaae.html';
  await verifyDeployment(origin, ['/', asset], async url => new Response(
    url.pathname === asset ? 'google-site-verification: google1ab91fb4cfeffaae.html' : 'site',
    { headers: { 'x-byteprowler-revision': 'approved' } }), 'approved');
  await assert.rejects(verifyDeployment(origin,['/'],async () => new Response(null,{status:302})), /health/);
  await assert.rejects(verifyDeployment(origin,['/'],async () => new Response('site'),'approved'), /revision/);
  await assert.rejects(verifyDeployment(origin,[asset],async () => new Response('<html/>')), /asset/);
});

function context(overrides = {}) {
  return {
    GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: commit,
    GITHUB_REF_PROTECTED: 'true', GITHUB_REPOSITORY: 'byteprowler/byteprowler',
    GITHUB_RUN_ID: '1', GITHUB_RUN_ATTEMPT: '1', CI_RESULT: 'success',
    VERCEL_TOKEN: 'fixture', VERCEL_PROJECT_ID: expected.projectId,
    VERCEL_ORG_ID: 'team_example', GH_TOKEN: 'fixture', ...overrides,
  };
}

test('only a successful main push or manual main run can reach the production job', () => {
  for (const event of ['push', 'workflow_dispatch']) {
    assert.doesNotThrow(() => assertEligible(context({ GITHUB_EVENT_NAME: event })));
    for (const ref of ['refs/pull/3/merge', 'refs/heads/v3', 'refs/heads/feature',
      'refs/heads/hosting/v2-cloudflare', 'refs/tags/main', 'refs/heads/Main']) {
      assert.throws(() => assertEligible(context({ GITHUB_EVENT_NAME: event, GITHUB_REF: ref })));
    }
  }
  for (const name of ['pull_request', 'pull_request_target', 'workflow_run', 'schedule', 'repository_dispatch']) {
    assert.throws(() => assertEligible(context({ GITHUB_EVENT_NAME: name })));
  }
  for (const result of ['skipped', 'failure', 'cancelled', '']) {
    assert.throws(() => assertEligible(context({ CI_RESULT: result })));
  }
  for (const patch of [{ GITHUB_REPOSITORY: 'fork/repo' }, { GITHUB_REF_PROTECTED: 'false' },
    { GITHUB_SHA: 'main' }, { VERCEL_PROJECT_ID: '' }, { VERCEL_TOKEN: '' }, { VERCEL_ORG_ID: '' }]) {
    assert.throws(() => assertEligible(context(patch)));
  }
});

function fixture() {
  const previous = { projectId: expected.projectId, deploymentId: 'dpl_original' };
  const state = {
    branch: { protected: true, commit: { sha: commit } },
    alias: previous, candidate: deployment, calls: [], checked: [], build: () => expected.digest,
    async main() { return state.branch; },
    async api(path) {
      if (path.startsWith('/v4/aliases/')) return state.alias;
      assert.equal(path, '/v13/deployments/' + deployment.url);
      return state.candidate;
    },
    cli(...args) {
      state.calls.push(args);
      if (args[0] === 'deploy') return 'https://' + deployment.url;
      assert.deepEqual(args, ['promote', deployment.id, '--yes']);
      state.alias = { ...previous, deploymentId: deployment.id };
    },
    async health(url, routes) {
      state.checked.push(url);
      assert.deepEqual(routes, ['/', '/projects', '/privacy', '/google1ab91fb4cfeffaae.html']);
    },
  };
  return state;
}

test('manual and automatic releases stage without moving domains, smoke test and promote the same V3 deployment', async () => {
  for (const event of ['push', 'workflow_dispatch']) {
    const state = fixture();
    await publish(context({ GITHUB_EVENT_NAME: event }), state);
    const [stage, promote] = state.calls;
    assert.deepEqual(stage.slice(0, 4), ['deploy', '--prebuilt', '--prod', '--skip-domain']);
    for (const [key, value] of Object.entries(deployment.meta)) assert.ok(stage.includes(key + '=' + value));
    assert.deepEqual(promote, ['promote', deployment.id, '--yes']);
    assert.deepEqual(state.checked, ['https://' + deployment.url, 'https://byteprowler.vercel.app']);
  }
});

test('an older run cannot stage or promote when main moves before build, after build or after smoke tests', async () => {
  for (const point of [1, 2, 3]) {
    const state = fixture();
    let reads = 0;
    state.main = () => ++reads === point ? { protected: true, commit: { sha: 'b'.repeat(40) } } : state.branch;
    await assert.rejects(publish(context(), state), /main/);
    assert.equal(reads, point);
    assert.deepEqual(state.calls.map(call => call[0]), point === 3 ? ['deploy'] : []);
  }
});

test('wrong project, lost protection, failed health, provider drift and substituted metadata block promotion', async () => {
  for (const change of [
    s => { s.branch.protected = false; },
    s => { s.alias = { ...s.alias, projectId: 'prj_other' }; },
    s => { s.build = () => { throw new Error('build failed'); }; },
    s => { s.candidate = { ...deployment, meta: {} }; },
    s => { s.cli = () => 'https://unexpected.invalid'; },
    s => { s.health = async () => { throw new Error('route failure'); }; },
    s => { s.health = async () => { s.alias = { ...s.alias, deploymentId: 'dpl_replaced' }; }; },
  ]) {
    const state = fixture();
    change(state);
    await assert.rejects(publish(context(), state));
    assert.ok(!state.calls.some(call => call[0] === 'promote'));
  }
});

test('workflow keeps the production credentials behind successful CI, scoped to protected main', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const [checks, release] = workflow.split('\n  deploy:\n');
  assert.match(checks, /pull_request:\n    branches: \[main\]\n  push:\n    branches: \[main\]\n  workflow_dispatch:/);
  assert.doesNotMatch(checks, /\$\{\{\s*secrets\.|pull_request_target|workflow_run/);
  for (const command of ['install --frozen-lockfile', 'lint', 'typecheck', 'test:release', 'test', 'build']) {
    assert.ok(checks.includes('run: pnpm ' + command + '\n'));
  }
  assert.match(release, /needs: checks/);
  assert.match(release, /needs\.checks\.result == 'success'/);
  assert.match(release, /github\.event_name == 'push' \|\| github\.event_name == 'workflow_dispatch'/);
  assert.match(release, /github\.ref == 'refs\/heads\/main' && github\.ref_protected/);
  assert.match(release, /cancel-in-progress: false/);
  assert.match(release, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(release, /node scripts\/release\/deploy.mjs/);
  assert.doesNotMatch(workflow, /cloudflare|wrangler|netlify|contents: write|pull_request_target/i);
  const settings = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url)));
  assert.equal(settings.git.deploymentEnabled, false);
  const guard = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8');
  assert.match(guard, /\[context.production\]/);
  assert.match(guard, /ignore = "exit 0"/);
  assert.match(guard, /exit 1"/);
});

test('a failed live readback is reported without a second promotion', async () => {
  const provider = fixture();
  const command = provider.cli;
  provider.cli = (...args) => {
    const response = command(...args);
    if (args[0] === 'promote') provider.alias.deploymentId = 'dpl_other';
    return response;
  };
  await assert.rejects(publish(context(), provider), /promotion/);
  assert.equal(provider.calls.filter(args => args[0] === 'promote').length, 1);
  assert.equal(provider.checked.length, 1);
});

test('a pull request or incomplete CI fails before a provider read or build', async () => {
  for (const patch of [{ GITHUB_EVENT_NAME: 'pull_request' }, { CI_RESULT: 'failure' },
    { GITHUB_REF: 'refs/heads/hosting/v2-cloudflare' }]) {
    await assert.rejects(publish(context(patch), {}), /protected main/);
  }
});
