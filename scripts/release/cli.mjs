import { readFileSync } from 'node:fs';
import { planPromotion, planRelease, planRollback, resolveTarget, validateManifest, verifySource } from './controller.mjs';
import { deploymentPlan } from './providers.mjs';
import { verifyGenerationRun } from './trust.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
try {
  const manifest = validateManifest(read(new URL('../../deployment/manifest.json', import.meta.url)));
  const [command, branch, revision, mode = 'manual'] = process.argv.slice(2);
  let result;
  switch (command) {
    case 'validate':
      result = { valid: true };
      break;
    case 'deploy-plan': {
      const target = resolveTarget(manifest, branch, mode, { dryRun: true });
      result = { branch, revision, tree: verifySource(process.cwd(), branch, revision),
        enabled: target.enabled, commands: deploymentPlan(target) };
      break;
    }
    case 'generation-plan': {
      const event = read(process.env.GITHUB_EVENT_PATH);
      if (event.action !== 'completed' || event.repository?.full_name !== process.env.GITHUB_REPOSITORY) {
        throw new Error('Untrusted generation workflow event');
      }
      const source = 'v3';
      const commit = verifyGenerationRun(event.repository, event.workflow_run, source, read(branch));
      const target = resolveTarget(manifest, source, 'automatic', { dryRun: true });
      result = { branch: source, revision: commit, tree: verifySource(process.cwd(), source, commit),
        enabled: target.enabled, commands: deploymentPlan(target) };
      break;
    }
    case 'launch-plan': {
      const commit = branch;
      const baseline = revision;
      const tree = verifySource(process.cwd(), 'v3', commit);
      result = { ...planPromotion(process.cwd(), manifest, {
        sourceBranch: 'v3', commit, tree, baseline,
      }), vercel: 'owner-reviewed squash then main CI', cloudflare: 'blocked: no verified Pages-compatible build or project' };
      break;
    }
    case 'release-plan':
      result = planRelease(process.cwd(), manifest, read(branch), read(revision));
      break;
    case 'rollback-plan':
      result = planRollback(process.cwd(), manifest, read(branch), revision, mode);
      break;
    default:
      throw new Error('Unknown release command');
  }
  process.stdout.write(JSON.stringify({ dryRun: true, ...result }, null, 2) + '\n');
} catch {
  process.stderr.write('Release plan rejected. Review the manifest, input and repository state.\n');
  process.exitCode = 1;
}
