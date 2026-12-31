import { permitsProductionAuthority, requireGitDeploymentDisabled } from './production.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sha = /^[a-f0-9]{40}$/;
const versionBranch = /^v[1-9]\d*$/;
const providers = new Set(['vercel', 'netlify', 'cloudflare-workers', 'cloudflare-pages']);
const safePath = /^(?:[.\w-]+\/)*[.\w-]+\/?$/;
const require = (condition, message) => {
  if (!condition) throw new Error(message);
};

export function validateManifest(manifest) {
  const production = manifest.production;
  require(manifest.version === 1 && production?.branch === 'main' &&
    production.provider === 'vercel' && production.role === 'production' &&
    production.mode === 'release', 'Invalid production contract');
  require(manifest.versions && Array.isArray(manifest.infrastructure) &&
    manifest.infrastructure.length > 0 && manifest.infrastructure.every(path =>
      safePath.test(path) && !path.split('/').some(part => part === '.' || part === '..' || part === '.git') &&
      /^(?:\.github\/workflows\/[\w-]+\.yml|deployment\/|scripts\/release\/|netlify\.toml)$/.test(path)),
  'Invalid infrastructure ownership');
  const keys = new Set();
  const origins = new Set();
  for (const [branch, target] of [['main', production], ...Object.entries(manifest.versions)]) {
    require((branch === 'main' || versionBranch.test(branch) &&
      ['historical','preview'].includes(target.role) && ['manual','automatic'].includes(target.mode)) &&
      providers.has(target.provider) && ['npm','pnpm'].includes(target.pm) &&
      [22, 26].includes(target.node) && typeof target.enabled === 'boolean' &&
      ['next-node','static','worker'].includes(target.runtime) &&
      safePath.test(target.output) && !target.output.split('/').some(part => ['.','..','.git'].includes(part)) &&
      /^BP_[A-Z0-9_]+_PROJECT$/.test(target.projectVariable) && !keys.has(target.projectVariable),
    'Invalid or overlapping deployment target');
    require(target.provider !== 'cloudflare-pages' || target.runtime === 'static', 'Pages requires static output');
    require(target.provider !== 'cloudflare-workers' || target.runtime === 'worker', 'Workers requires adapted output');
    require(Array.isArray(target.healthPaths) && target.healthPaths.includes('/') &&
      target.healthPaths.every(path => /^\/(?!\/)[\w./-]*$/.test(path) && !path.split('/').includes('..')),
    'Invalid health check paths');
    if (target.healthOrigin !== null) {
      const url = new URL(target.healthOrigin);
      require(url.protocol === 'https:' && url.origin === target.healthOrigin && !origins.has(url.origin),
        'Invalid or overlapping health origins');
      origins.add(url.origin);
    }
    require(!target.enabled || target.healthOrigin, 'Enabled target needs a health origin');
    keys.add(target.projectVariable);
  }
  return manifest;
}

export function resolveTarget(manifest, branch, mode, { dryRun = false } = {}) {
  validateManifest(manifest);
  const target = branch === 'main' ? manifest.production : Object.hasOwn(manifest.versions, branch) && manifest.versions[branch];
  require(target, 'Unsupported branch');
  require(branch !== 'main' || mode === 'release' || mode === 'rollback', 'Production requires release authorization');
  require(branch === 'main' || mode === 'manual' || mode === 'scheduled' ||
    (mode === 'automatic' && target.mode === 'automatic'), 'Unsupported deployment mode');
  require(dryRun || target.enabled, 'Deployment target is disabled');
  return target;
}

function git(cwd, args, index) {
  try {
    return execFileSync('git', args, {
      cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'],
      ...(index ? { env: { ...process.env, GIT_INDEX_FILE: index } } : {}),
      maxBuffer: 16 * 1024 * 1024,
    }).trimEnd();
  } catch {
    throw new Error('Git verification failed');
  }
}

export function verifySource(cwd, branch, commit) {
  require(sha.test(commit) && (branch === 'main' || versionBranch.test(branch)), 'Invalid source revision');
  require(git(cwd, ['rev-parse', commit + '^{commit}']) === commit, 'Source must name an exact commit');
  git(cwd, ['merge-base','--is-ancestor',commit,'refs/remotes/origin/' + branch]);
  return git(cwd, ['rev-parse', commit + '^{tree}']);
}

export function planPromotion(cwd, manifest, { sourceBranch, commit, tree, baseline }) {
  require(sha.test(tree) && sha.test(baseline), 'Missing tree or production baseline');
  require(git(cwd, ['rev-parse','refs/remotes/origin/main']) === baseline, 'Production baseline changed');
  require(verifySource(cwd, sourceBranch, commit) === tree, 'Approved source tree changed');
  const temp = mkdtempSync(join(tmpdir(), 'byteprowler-index-'));
  const index = join(temp, 'index');
  try {
    git(cwd, ['read-tree', commit], index);
    git(cwd, ['rm','-rf','--cached','--ignore-unmatch','--',...manifest.infrastructure], index);
    const present = manifest.infrastructure.filter(path => git(cwd, ['ls-tree','-r',baseline,'--',path]));
    if (present.length) git(cwd, ['restore','--staged','--source=' + baseline,'--',...present], index);
    const result = git(cwd, ['write-tree'], index);
    requireGitDeploymentDisabled(cwd, result);
    const difference = (against, paths) => git(cwd, ['diff','--no-renames','--name-only',against,result,'--',...paths]);
    require(!difference(tree, ['.', ...manifest.infrastructure.map(path => ':(exclude)' + path)]) &&
      !difference(baseline, manifest.infrastructure), 'Promotion tree verification failed');
    return { tree: result, parents: [baseline], sourceCommit: commit };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export function evaluateRelease(record, ledger, now = Date.now()) {
  require(record?.version === 1 && /^[a-z0-9-]{3,80}$/.test(record.id) &&
    versionBranch.test(record.sourceBranch) && sha.test(record.commit) && sha.test(record.tree) &&
    ['approved','cancelled','pending'].includes(record.status) &&
    record.checks?.commit === record.commit && record.checks.result === 'success' &&
    /^https:\/\/github\.com\/[^/]+\/[^/]+\/actions\/runs\/\d+$/.test(record.checks.run) &&
    Number.isFinite(now), 'Invalid release record');
  if (record.status !== 'approved') return record.status;
  if (ledger[record.id]) return ledger[record.id] === 'successful' ? 'completed' : 'reconcile';
  const start = Date.parse(record.notBefore);
  const end = Date.parse(record.expiresAt);
  require(Number.isFinite(start) && Number.isFinite(end) && start < end &&
    end - start <= 24 * 60 * 60 * 1000, 'Invalid release window');
  if (now < start) return 'future';
  if (now >= end) return 'expired';
  return 'due';
}

export function planRelease(cwd, manifest, record, ledger, now) {
  const state = evaluateRelease(record, ledger, now);
  if (state !== 'due') return { state };
  const target = resolveTarget(manifest, record.destination, record.destination === 'main' ? 'release' : 'scheduled', { dryRun: true });
  if (record.destination !== 'main') {
    require(record.destination === record.sourceBranch && verifySource(cwd, record.sourceBranch, record.commit) === record.tree,
      'Scheduled source does not match target');
    return { state, target: target.provider, commit: record.commit };
  }
  return { state, target: target.provider, ...planPromotion(cwd, manifest, record) };
}

export function planRollback(cwd, manifest, checkpoint, baseline, mode) {
  require(checkpoint?.status === 'successful' && checkpoint.destination === 'main' &&
    ['hosting','git'].includes(mode) && /^dpl_[A-Za-z0-9]+$/.test(checkpoint.deploymentId),
  'Invalid rollback checkpoint');
  require(sha.test(baseline) && git(cwd, ['rev-parse','refs/remotes/origin/main']) === baseline,
    'Production baseline changed');
  require(verifySource(cwd, checkpoint.sourceBranch, checkpoint.commit) === checkpoint.tree,
    'Rollback source tree changed');
  return mode === 'hosting'
    ? { deploymentId: checkpoint.deploymentId, mainRemains: baseline }
    : planPromotion(cwd, manifest, { ...checkpoint, baseline });
}

// Execution ports must be supplied by an approved deployment integration.
// The checked-in CLI never supplies live ports.
export async function runApprovedRelease({ manifest, cwd, record, services, ledger, now }) {
  const current = await ledger.get(record.id);
  const plan = planRelease(cwd, manifest, record, { [record.id]: current?.status }, now);
  if (plan.state !== 'due') return plan;
  const target = resolveTarget(manifest, record.destination,
    record.destination === 'main' ? 'release' : 'scheduled');
  const production = record.destination === 'main';
  require(!production || permitsProductionAuthority(await services.readAuthority(), 'controller'),
    'Central production controller is not authorized');
  await services.verifyApproval(record);
  const claim = await ledger.claim(record);
  if (!claim) return { state: 'reconcile' };

  let phase = 'building';
  async function advance(next, identity) {
    await ledger.transition(record.id, claim, phase, next, identity);
    phase = next;
  }
  let providerPhase = false;
  try {
    const artifact = await services.prepare({ record, plan, target });
    if (!artifact?.id || production && !sha.test(artifact.productionCommit)) {
      throw new Error('Candidate identity unavailable');
    }
    await services.verify(artifact, { record, target, live: false });
    await advance('candidate-verified', { artifactId: artifact.id, productionCommit: artifact.productionCommit });
    if (production) {
      await advance('promoting-git');
      providerPhase = true;
      await services.promoteGit({ baseline: record.baseline, ...plan, commit: artifact.productionCommit });
      await advance('git-promoted');
    }
    await advance('promoting-host');
    providerPhase = true;
    await services.promoteHost(artifact, target);
    await advance('verifying-live');
    await services.verify(artifact, { record, target, live: true });
    await advance('successful');
    return { state: 'successful' };
  } catch {
    // A failed state write may have reached the ledger. Never retry a mutation
    // or overwrite a newer phase when its acknowledgement is ambiguous.
    const status = providerPhase ? 'reconcile' : 'failed';
    try {
      await advance(status);
    } catch {
      return { state: 'reconcile', phase };
    }
    return { state: status, phase: providerPhase ? 'reconcile' : 'failed' };
  }
}
