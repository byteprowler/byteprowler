import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { authorizeProductionRun, classifyProductionChange, deploymentAuthority, permitsProductionAuthority,
  requireProductionCheckpoint, verifyVercelArtifact, vercelProductionReader, reconcileVercelDeployment,
  planVercelRollback } from './production.mjs';

const commit = 'a'.repeat(40);
const dispatch = {
  ref: 'refs/heads/main', sender: { id: 7, type: 'User' },
  repository: { id: 1, default_branch: 'main', owner: { id: 7, type: 'User' } },
};
const env = { GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_SHA: commit,
  GITHUB_REF: dispatch.ref, GITHUB_RUN_ATTEMPT: '1', GITHUB_ACTOR_ID: '7' };

test('only the owner can request production on current main, even with launch authority', () => {
  assert.equal(authorizeProductionRun(dispatch, env, commit), commit);
  for (const name of ['push', 'schedule', 'pull_request', 'workflow_run', 'repository_dispatch']) {
    assert.throws(() => authorizeProductionRun(dispatch, { ...env, GITHUB_EVENT_NAME: name }, commit));
  }
  for (const change of [{ GITHUB_ACTOR_ID: '8' }, { GITHUB_RUN_ATTEMPT: '2' }, { GITHUB_REF: 'refs/heads/v3' },
    { GITHUB_SHA: 'b'.repeat(40) }]) {
    assert.throws(() => authorizeProductionRun(dispatch, { ...env, ...change }, commit));
  }
  for (const change of [{ sender: { id: 8, type: 'User' } }, { sender: { id: 7, type: 'Bot' } },
    { ref: 'refs/tags/main' }, { repository: { ...dispatch.repository, default_branch: 'v3' } }]) {
    assert.throws(() => authorizeProductionRun({ ...dispatch, ...change }, env, commit));
  }
  assert.throws(() => authorizeProductionRun(dispatch, env, 'b'.repeat(40)));
});

test('production authority is exclusive and defaults to paused', () => {
  for (const value of ['', 'legacy', 'controller', 'launch', 'paused']) {
    const authority = deploymentAuthority(value);
    assert.ok(['legacy','controller','launch'].filter(mode => permitsProductionAuthority(authority, mode)).length <= 1);
  }
  assert.equal(deploymentAuthority(), 'paused');
  assert.throws(() => deploymentAuthority('legacy,controller'));
});

test('eligibility compares all changes since production, including mixed pushes and Vercel safety', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'byteprowler-production-'));
  const manifest = JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url)));
  function git(...args) {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  }
  const put = (path, data) => writeFileSync(join(cwd, path), data);
  function snapshot() {
    git('add','-A');
    git('-c','user.name=Synthetic test','-c','user.email=test@example.invalid','commit','-m','snapshot');
    return git('rev-parse','HEAD');
  }
  try {
    git('init','-b','main');
    put('vercel.json','{"git":{"deploymentEnabled":false}}');
    put('app.js','before');
    const baseline = snapshot();
    assert.equal(classifyProductionChange(cwd, manifest, baseline, baseline), 'unchanged');
    mkdirSync(join(cwd,'deployment'));
    put('deployment/README.md','instructions');
    const infrastructure = snapshot();
    assert.equal(classifyProductionChange(cwd, manifest, baseline, infrastructure), 'infrastructure');
    put('app.js','after');
    snapshot();
    put('deployment/README.md','revised');
    const mixed = snapshot();
    assert.equal(classifyProductionChange(cwd, manifest, baseline, mixed), 'application');
    put('vercel.json','{"git":{"deploymentEnabled":true}}');
    assert.throws(() => classifyProductionChange(cwd, manifest, baseline, snapshot()), /stay disabled/);
    rmSync(join(cwd,'vercel.json'));
    assert.throws(() => classifyProductionChange(cwd, manifest, baseline, snapshot()));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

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

test('same-commit manual rebuild and rollback require explicit checkpoint reconciliation', () => {
  const previous = { id: deployment.id, projectId: deployment.projectId, sourceCommit: commit };
  assert.doesNotThrow(() => requireProductionCheckpoint({ deploymentId: deployment.id, projectId: expected.projectId }, deployment, previous));
  const rebuilt = { ...previous, id: 'dpl_manual' };
  assert.equal(reconcileVercelDeployment(previous, rebuilt), 'same-source-new-deployment');
  assert.equal(reconcileVercelDeployment(previous, { ...rebuilt, sourceCommit: 'e'.repeat(40) }), 'changed-source');
  assert.equal(reconcileVercelDeployment(previous, { ...rebuilt, projectId: 'prj_other' }), 'unknown');
  assert.throws(() => requireProductionCheckpoint({ deploymentId: rebuilt.id, projectId: expected.projectId }, deployment, previous));
  assert.deepEqual(planVercelRollback(rebuilt, previous), ['vercel','rollback','dpl_approved']);
  assert.throws(() => planVercelRollback(rebuilt, { ...previous, projectId: 'prj_other' }));
});
