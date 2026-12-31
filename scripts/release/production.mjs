import { execFileSync } from 'node:child_process';
import { validateDefaultBranch } from './trust.mjs';

const sha = /^[a-f0-9]{40}$/;
const deploymentId = /^dpl_[A-Za-z0-9]+$/;

export function deploymentAuthority(value) {
  if (!value || value === 'paused') return 'paused';
  if (value === 'legacy' || value === 'controller' || value === 'launch') return value;
  throw new Error('Invalid production authority');
}

export function permitsProductionAuthority(value, operation) {
  return ['legacy', 'controller', 'launch'].includes(operation) && deploymentAuthority(value) === operation;
}

export function authorizeProductionRun(event, env, main) {
  const repo = event.repository;
  validateDefaultBranch(repo);
  if (env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || env.GITHUB_RUN_ATTEMPT !== '1' ||
      env.GITHUB_REF !== 'refs/heads/main' || event.ref !== env.GITHUB_REF ||
      !sha.test(main) || env.GITHUB_SHA !== main ||
      repo.owner?.type !== 'User' || !Number.isSafeInteger(repo.owner.id) ||
      event.sender?.type !== 'User' || event.sender.id !== repo.owner.id ||
      String(repo.owner.id) !== env.GITHUB_ACTOR_ID) {
    throw new Error('Expected a first-attempt owner dispatch on the current main SHA');
  }
  return main;
}

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

export function requireGitDeploymentDisabled(cwd, tree) {
  const config = JSON.parse(git(cwd, 'show', tree + ':vercel.json'));
  if (config.git?.deploymentEnabled !== false) throw new Error('Automatic Vercel Git deployment must stay disabled');
}

export function classifyProductionChange(cwd, manifest, deployed, candidate) {
  if (!sha.test(deployed) || !sha.test(candidate)) throw new Error('Production checkpoint unavailable');
  git(cwd, 'merge-base', '--is-ancestor', deployed, candidate);
  requireGitDeploymentDisabled(cwd, candidate);
  const paths = git(cwd, 'diff', '--no-renames', '--name-only', '-z', deployed, candidate, '--')
    .split('\0').filter(Boolean);
  if (!paths.length) return 'unchanged';
  return paths.every(path => manifest.infrastructure.some(owned =>
    owned.endsWith('/') ? path.startsWith(owned) : path === owned)) ? 'infrastructure' : 'application';
}

// GitHub squash merges preserve one reviewed main parent. The source is
// authenticated separately: it cannot be a second parent on linear main.
export function verifyLaunchMerge(cwd, manifest, candidate, approved, baseline) {
  if (![candidate, approved, baseline].every(id => sha.test(id ?? ''))) {
    throw new Error('Launch requires full commit pins');
  }
  if (git(cwd, 'rev-parse', 'refs/remotes/origin/v3').trim() !== approved) {
    throw new Error('Approved V3 head moved');
  }
  const parents = git(cwd, 'rev-list', '--parents', '-n', '1', candidate).trim().split(' ');
  if (parents.length !== 2 || parents[1] !== baseline) {
    throw new Error('Expected a single parent at reviewed main');
  }
  const application = ['.', ...manifest.infrastructure.map(path => ':(exclude)' + path)];
  const differences = (base, paths) => git(cwd, 'diff', '--name-only', '--no-renames', base, candidate, '--', ...paths);
  if (differences(approved, application) || differences(baseline, manifest.infrastructure)) {
    throw new Error('Launch tree differs from approved application or central infrastructure');
  }
  requireGitDeploymentDisabled(cwd, candidate);
}

export function verifyVercelArtifact(deployment, expected) {
  if (!deploymentId.test(deployment?.id) || deployment.projectId !== expected.projectId ||
      deployment.readyState !== 'READY' || deployment.target !== 'production' ||
      !sha.test(expected.sourceCommit) || !/^[a-zA-Z0-9_-]{1,160}$/.test(expected.operation ?? '') || !/^[a-f0-9]{64}$/.test(expected.digest) ||
      deployment.meta?.bpSourceCommit !== expected.sourceCommit ||
      deployment.meta?.bpArtifactDigest !== expected.digest ||
      deployment.meta?.bpOperation !== expected.operation) {
    throw new Error('Vercel production artifact identity did not match');
  }
  const origin = new URL('https://' + deployment.url);
  if (origin.host !== deployment.url || !origin.hostname.endsWith('.vercel.app')) {
    throw new Error('Unexpected Vercel deployment origin');
  }
  return { id: deployment.id, origin: origin.origin };
}

export function requireProductionCheckpoint(alias, deployment, expected) {
  if (!deploymentId.test(expected.id) || alias?.deploymentId !== expected.id || alias.projectId !== expected.projectId ||
      deployment?.id !== expected.id || deployment.projectId !== expected.projectId ||
      deployment.readyState !== 'READY' || deployment.target !== 'production' ||
      (expected.sourceCommit && (deployment.meta?.bpSourceCommit ?? deployment.meta?.githubCommitSha) !== expected.sourceCommit)) {
    throw new Error('Production deployment changed; reconcile before proceeding');
  }
}

export function vercelProductionReader(request, domain) {
  if (!/^[a-z0-9-]+\.vercel\.app$/.test(domain)) throw new Error('Invalid production domain');
  return {
    alias: () => request('/v4/aliases/' + domain),
    deployment: id => {
      if (!deploymentId.test(id) && !/^[a-z0-9-]+\.vercel\.app$/.test(id)) {
        throw new Error('Invalid deployment reference');
      }
      return request('/v13/deployments/' + id);
    },
  };
}

export function reconcileVercelDeployment(previous, current) {
  if (!deploymentId.test(previous?.id) || !deploymentId.test(current?.id) ||
      !previous.projectId || current.projectId !== previous.projectId ||
      !sha.test(previous.sourceCommit) || !sha.test(current.sourceCommit)) return 'unknown';
  if (previous.id === current.id) return previous.sourceCommit === current.sourceCommit ? 'unchanged' : 'unknown';
  return previous.sourceCommit === current.sourceCommit ? 'same-source-new-deployment' : 'changed-source';
}

export function planVercelRollback(current, checkpoint) {
  if (!['same-source-new-deployment','changed-source'].includes(reconcileVercelDeployment(checkpoint, current))) {
    throw new Error('Invalid rollback checkpoint');
  }
  return ['vercel','rollback',checkpoint.id];
}
