import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { evaluateRelease, planPromotion, planRelease, planRollback, resolveTarget, validateManifest } from './controller.mjs';
import { deploymentPlan, verifyDeployment } from './providers.mjs';
import { verifyLaunchMerge } from './production.mjs';

const manifest = JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url), 'utf8'));
const record = {
  version: 1, id: 'v3-production', status: 'approved', destination: 'main', sourceBranch: 'v3',
  commit: 'a'.repeat(40), tree: 'b'.repeat(40),
  notBefore: '2026-12-31T23:00:00Z', expiresAt: '2027-01-01T01:00:00Z',
  checks: { commit: 'a'.repeat(40), result: 'success', run: 'https://github.com/example/portfolio/actions/runs/1' },
};
const start = Date.parse(record.notBefore);

test('deployment routing refuses disabled, unknown, and manually requested production targets', () => {
  assert.throws(() => resolveTarget(manifest, 'v3', 'automatic'), /disabled/);
  assert.throws(() => resolveTarget(manifest, 'toString', 'manual'), /Unsupported/);
  assert.throws(() => resolveTarget(manifest, 'main', 'manual', { dryRun: true }), /authorization/);
  assert.throws(() => resolveTarget(manifest, 'v2', 'automatic', { dryRun: true }), /mode/);
  assert.equal(resolveTarget(manifest, 'v1', 'manual', { dryRun: true }).provider, 'netlify');
  assert.equal(deploymentPlan(manifest.production).at(-1).at(-1), '--skip-domain');
});

test('manifest rejects role collision, duplicate project references and server builds on Pages', () => {
  for (const overrides of [{ role: 'production' }, { projectVariable: manifest.production.projectVariable },
    { provider: 'cloudflare-pages' }]) {
    const copy = structuredClone(manifest);
    Object.assign(copy.versions.v3, overrides);
    assert.throws(() => validateManifest(copy));
  }
});

test('scheduler rejects future, cancelled, expired and previously executed records', () => {
  assert.equal(evaluateRelease(record, {}, start - 1), 'future');
  assert.equal(evaluateRelease(record, {}, start), 'due');
  assert.equal(evaluateRelease(record, {}, Date.parse(record.expiresAt)), 'expired');
  assert.equal(evaluateRelease({ ...record, status: 'cancelled' }, {}, start), 'cancelled');
  assert.equal(evaluateRelease(record, { [record.id]: 'successful' }, start), 'completed');
  assert.equal(evaluateRelease(record, { [record.id]: 'deploying' }, start), 'reconcile');
  assert.throws(() => evaluateRelease({ ...record, commit: 'c'.repeat(40) }, {}, start), /Invalid/);
});

test('tree-equivalent promotion uses the pinned revision and retains centralized infrastructure', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'byteprowler-release-test-'));
  function git(...args) {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  }
  const put = (path, contents) => writeFileSync(join(cwd, path), contents);
  const commitAll = message => {
    git('add','-A');
    git('commit','-m',message);
    return git('rev-parse','HEAD');
  };
  try {
    git('init','-b','main');
    git('config','user.email','synthetic@example.invalid');
    git('config','user.name','Synthetic test');
    mkdirSync(join(cwd,'deployment'));
    put('deployment/owned.txt','production orchestration');
    put('netlify.toml','production guard');
    put('obsolete.txt','previous generation');
    put('vercel.json', JSON.stringify({ git: { deploymentEnabled: false } }));
    const baseline = commitAll('production');
    git('update-ref','refs/remotes/origin/main',baseline);
    git('switch','-c','v3');
    put('deployment/owned.txt','branch copy');
    put('netlify.toml','branch override');
    put('app.txt','approved');
    rmSync(join(cwd,'obsolete.txt'));
    const commit = commitAll('approved');
    const tree = git('rev-parse','HEAD^{tree}');
    put('app.txt','unapproved newer commit');
    const newer = commitAll('later work');
    git('update-ref','refs/remotes/origin/v3',newer);
    git('switch','main');
    const release = { ...record, commit, tree, baseline, checks: { ...record.checks, commit } };
    const plan = planRelease(cwd, manifest, release, {}, start);
    assert.deepEqual(plan.parents, [baseline]);
    assert.equal(plan.sourceCommit, commit);
    const squash = (content, parent) => git('commit-tree',content,'-p',parent,'-m','owner squash fixture');
    const candidate = squash(plan.tree, baseline);
    git('update-ref','refs/remotes/origin/v3',commit);
    assert.doesNotThrow(() => verifyLaunchMerge(cwd, manifest, candidate, commit, baseline));
    assert.throws(() => verifyLaunchMerge(cwd, manifest, candidate, newer, baseline), /head moved/);
    assert.throws(() => verifyLaunchMerge(cwd, manifest, candidate, commit, newer), /single parent/);
    const nonlinear = git('commit-tree',plan.tree,'-p',baseline,'-p',commit,'-m','nonlinear fixture');
    assert.throws(() => verifyLaunchMerge(cwd, manifest, nonlinear, commit, baseline), /single parent/);
    assert.throws(() => verifyLaunchMerge(cwd, manifest, squash(tree, baseline), commit, baseline), /differs/);
    assert.throws(() => verifyLaunchMerge(cwd, manifest, squash(baseline + '^{tree}', baseline), commit, baseline), /differs/);
    assert.equal(git('show',plan.tree + ':app.txt'),'approved');
    assert.equal(git('show',plan.tree + ':deployment/owned.txt'),'production orchestration');
    assert.equal(git('show',plan.tree + ':netlify.toml'),'production guard');
    assert.throws(() => git('show',plan.tree + ':obsolete.txt'));
    assert.equal(git('rev-parse','HEAD'),baseline);
    assert.equal(git('status','--porcelain'),'');
    const checkpoint = { ...release, status: 'successful', deploymentId: 'dpl_test' };
    assert.equal(planRollback(cwd, manifest, checkpoint, baseline, 'hosting').mainRemains,baseline);
    assert.equal(planRollback(cwd, manifest, checkpoint, baseline, 'git').tree,plan.tree);
    assert.throws(() => planPromotion(cwd, manifest, { ...release, baseline: newer }), /baseline changed/);
    assert.throws(() => planPromotion(cwd, manifest, { ...release, tree: baseline }), /source tree changed/);
  } finally {
    rmSync(cwd,{ recursive: true, force: true });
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

test('execution claims once and requires reconciliation after a failed host promotion', async () => {
  const { runApprovedRelease } = await import('./controller.mjs');
  const manifestEnabled = structuredClone(manifest);
  Object.assign(manifestEnabled.versions.v3, {
    enabled: true, healthOrigin: 'https://preview.example.invalid',
  });
  const cwd = mkdtempSync(join(tmpdir(), 'byteprowler-execution-test-'));
  function git(...args) {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  }
  try {
    git('init','-b','v3');
    git('-c','user.email=test@example.invalid','-c','user.name=Test','commit','--allow-empty','-m','approved');
    const commit = git('rev-parse','HEAD');
    git('update-ref','refs/remotes/origin/v3',commit);
    const release = { ...record, destination: 'v3', commit, tree: git('rev-parse','HEAD^{tree}'),
      checks: { ...record.checks, commit } };
    const { createLedger } = await import('./ledger.mjs');
    let state = { version: 1, entries: [] };
    const ledger = createLedger({ read: async () => ({ revision: 0, state }), write: async (_, next) => { state = next; return true; } });
    let promoted = 0;
    const services = {
      verifyApproval: async () => {},
      prepare: async () => ({ id: 'mock-artifact' }),
      verify: async () => {},
      promoteHost: async () => { promoted++; throw new Error('synthetic provider failure'); },
    };
    const input = { manifest: manifestEnabled, cwd, record: release, services, ledger, now: start };
    assert.deepEqual(await runApprovedRelease(input), { state: 'reconcile', phase: 'reconcile' });
    assert.deepEqual(await runApprovedRelease(input), { state: 'reconcile' });
    assert.equal(promoted, 1);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
