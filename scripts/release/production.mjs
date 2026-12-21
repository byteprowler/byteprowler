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

export function authorizeProductionRun(event, workflow, main) {
  const { repository, workflow_run: run } = event;
  validateDefaultBranch(repository);
  if (event.action !== 'completed' || !Number.isSafeInteger(repository.id) ||
      workflow?.path !== '.github/workflows/ci.yml' || workflow.state !== 'active' ||
      !Number.isSafeInteger(workflow.id) || run?.workflow_id !== workflow.id ||
      run.repository?.id !== repository.id || run.head_repository?.id !== repository.id ||
      run.event !== 'push' || run.status !== 'completed' || run.conclusion !== 'success' ||
      run.head_branch !== 'main' || !sha.test(run.head_sha) || run.head_sha !== main) {
    throw new Error('Production CI provenance or current main did not match');
  }
  return run.head_sha;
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

export function verifyLaunchMerge(cwd, manifest, candidate, approved, attempts) {
  if (!sha.test(candidate) || !sha.test(approved) || attempts.ci !== 1 || attempts.deploy !== '1') {
    throw new Error('Launch requires a pinned V3 commit and a first execution');
  }
  git(cwd, 'merge-base', '--is-ancestor', approved, 'refs/remotes/origin/v3');
  const [, firstParent, secondParent, extraParent] =
    git(cwd, 'rev-list', '--parents', '-n', '1', candidate).trim().split(' ');
  if (!firstParent || secondParent !== approved || extraParent) {
    throw new Error('Main must contain the approved two-parent V3 promotion');
  }
  const application = ['.', ...manifest.infrastructure.map(path => ':(exclude)' + path)];
  const differences = (base, paths) => git(cwd, 'diff', '--name-only', '--no-renames', base, candidate, '--', ...paths);
  if (differences(approved, application) || differences(firstParent, manifest.infrastructure)) {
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
