import test from 'node:test';
import assert from 'node:assert/strict';
import { createLedger, githubLedgerStore } from './ledger.mjs';
import { verifyGenerationRun, validateDefaultBranch } from './trust.mjs';
import { verifyProjectIsolation } from './providers.mjs';

const commit = 'a'.repeat(40);
const request = { id: 'release-one', commit, destination: 'main' };
function setup() {
  let state = { version: 1, entries: [] };
  let revision = 0;
  return createLedger({
    read: async () => ({ revision, state }),
    write: async (expected, next) => {
      if (expected !== revision) return false;
      state = next;
      revision++;
      return true;
    },
  });
}

test('concurrent scheduler calls and rollback share a production claim', async () => {
  const ledger = setup();
  const claims = await Promise.all([ledger.claim(request), ledger.claim(request),
    ledger.claim({ ...request, id: 'rollback-one', kind: 'rollback' })]);
  assert.equal(claims.filter(Boolean).length, 1);
  assert.ok(await ledger.claim({ ...request, id: 'preview-one', destination: 'v3' }));
});

test('interrupted build can be closed explicitly without reusing its release ID', async () => {
  const ledger = setup();
  const claim = await ledger.claim(request);
  assert.equal(await ledger.reconcile(request.id, claim, 'building', { kind: 'unknown' }), null);
  assert.equal(await ledger.reconcile(request.id, claim, 'building', { kind: 'no-production-mutation' }), 'aborted');
  assert.equal(await ledger.claim(request), null);
  assert.ok(await ledger.claim({ ...request, id: 'release-two' }));
});

test('Git interruption, lost provider response and lost final write require exact live evidence', async () => {
  for (const stop of ['promoting-git','promoting-host','verifying-live']) {
    const ledger = setup();
    const claim = await ledger.claim(request);
    const phases = ['building','candidate-verified','promoting-git','git-promoted','promoting-host','verifying-live'];
    for (let i = 0; i < phases.indexOf(stop); i++) {
      await ledger.transition(request.id, claim, phases[i], phases[i + 1],
        i === 0 ? { artifactId: 'dpl_test', productionCommit: commit } : {});
    }
    assert.equal(await ledger.claim({ ...request, id: 'rollback-one', kind: 'rollback' }), null);
    assert.equal(await ledger.reconcile(request.id, claim, stop,
      { kind: 'verified', healthy: false, artifactId: 'dpl_test', productionCommit: commit }), null);
    assert.equal(await ledger.reconcile(request.id, claim, stop,
      { kind: 'verified', healthy: true, artifactId: 'dpl_test', productionCommit: 'b'.repeat(40) }), null);
    assert.equal(await ledger.reconcile(request.id, claim, stop,
      { kind: 'verified', healthy: true, artifactId: 'dpl_test', productionCommit: commit }), 'successful');
    assert.equal(await ledger.claim(request), null);
  }
});

test('stale phase and wrong ownership cannot write ledger state', async () => {
  const ledger = setup();
  const claim = await ledger.claim(request);
  await assert.rejects(ledger.transition(request.id, 'wrong', 'building', 'failed'), /Invalid/);
  await ledger.transition(request.id, claim, 'building', 'candidate-verified');
  await assert.rejects(ledger.transition(request.id, claim, 'building', 'failed'), /Invalid/);
});

test('GitHub ledger uses a pinned read and non-force, single-parent update', async () => {
  const newer = 'b'.repeat(40);
  const tree = 'c'.repeat(40);
  const state = { version: 1, entries: [] };
  let head = commit;
  const store = githubLedgerStore(async (method, path, body) => {
    if (path.startsWith('/git/ref/')) return { status: 200, data: { object: { sha: head } } };
    if (path.startsWith('/contents/')) {
      assert.equal(path, '/contents/release-state.json?ref=' + commit);
      return { status: 200, data: { encoding: 'base64', content: Buffer.from(JSON.stringify(state)).toString('base64') } };
    }
    if (path === '/git/trees') return { status: 201, data: { sha: tree } };
    if (path === '/git/commits') {
      assert.deepEqual(body, { message: 'Record release state', tree, parents: [commit] });
      return { status: 201, data: { sha: newer } };
    }
    assert.equal(method, 'PATCH');
    assert.deepEqual(body, { sha: newer, force: false });
    head = newer;
    return { status: 200, data: { object: { sha: head } } };
  });
  assert.deepEqual(await store.read(), { revision: commit, state });
  assert.equal(await store.write(commit, state), true);
  assert.equal(await store.write(commit, state), false);
});

test('GitHub ref update conflict retries only on observed movement; lost ack fails closed', async () => {
  const state = { version: 1, entries: [] };
  const newer = 'b'.repeat(40);
  for (const scenario of ['moving-conflict','static-rejection','lost-ack']) {
    let head = commit;
    const store = githubLedgerStore(async (method, path) => {
      if (method === 'GET') return { status: 200, data: { object: { sha: head } } };
      if (method === 'POST') return { status: 201, data: { sha: newer } };
      if (scenario !== 'static-rejection') head = newer;
      if (scenario === 'lost-ack') throw new Error('network');
      return { status: 422 };
    });
    if (scenario === 'moving-conflict') assert.equal(await store.write(commit, state), false);
    else await assert.rejects(store.write(commit, state), /unknown|rejected/);
  }
});

test('only successful same-repository version pushes from main-default configuration are trusted', () => {
  const repo = { id: 42, default_branch: 'main' };
  const workflow = { id: 123, path: '.github/workflows/generation-caller.yml', state: 'active' };
  const run = { workflow_id: 123, repository: { id: 42 }, head_repository: { id: 42 },
    event: 'push', conclusion: 'success', head_branch: 'v3', head_sha: commit };
  assert.equal(verifyGenerationRun(repo, run, 'v3', workflow), commit);
  for (const workflowId of [124, undefined, '123']) {
    assert.throws(() => verifyGenerationRun(repo, { ...run, workflow_id: workflowId }, 'v3', workflow), /Untrusted/);
  }
  assert.throws(() => verifyGenerationRun(repo, run, 'v3',
    { ...workflow, path: '.github/workflows/generation-ci.yml' }), /Untrusted/);
  assert.throws(() => verifyGenerationRun(repo, run, 'v3',
    { ...workflow, state: 'disabled_manually' }), /Untrusted/);
  assert.throws(() => validateDefaultBranch({ default_branch: 'master' }), /default/);
  for (const patch of [{ event: 'pull_request' }, { head_repository: { id: 1 } },
    { head_branch: 'main' }, { conclusion: 'failure' }, { head_sha: 'v3' }]) {
    assert.throws(() => verifyGenerationRun(repo, { ...run, ...patch }, 'v3', workflow), /Untrusted/);
  }
});

test('different configuration names cannot route a preview to production project identity', () => {
  const production = { provider: 'vercel', id: 'project-production' };
  assert.doesNotThrow(() => verifyProjectIsolation('v3', { role: 'preview', provider: 'vercel' },
    { provider: 'vercel', id: 'project-preview' }, production));
  assert.throws(() => verifyProjectIsolation('v3', { role: 'preview', provider: 'vercel' },
    production, production), /isolation/);
  assert.throws(() => verifyProjectIsolation('main', { role: 'production', provider: 'vercel' },
    { provider: 'vercel', id: 'project-preview' }, production), /isolation/);
});
