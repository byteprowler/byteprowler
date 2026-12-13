import { readFileSync } from 'node:fs';
import { appendFileSync } from 'node:fs';
import { authorizeProductionRun, classifyProductionChange, deploymentAuthority, permitsProductionAuthority } from './production.mjs';
import { validateManifest } from './controller.mjs';

try {
  const [main, workflowFile, repository] = process.argv.slice(2);
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (event.repository?.full_name !== repository) throw new Error('Unexpected repository');
  const workflow = JSON.parse(readFileSync(workflowFile, 'utf8'));
  const commit = authorizeProductionRun(event, workflow, main);
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url), 'utf8')));
  const mode = deploymentAuthority(process.env.BP_PRODUCTION_AUTHORITY);
  const eligibility = classifyProductionChange(process.cwd(), manifest, process.env.BP_PRODUCTION_BASELINE_SHA, commit);
  console.log('Production eligibility: ' + eligibility + ' / ' + mode);
  appendFileSync(process.env.GITHUB_OUTPUT, 'commit=' + commit + '\n');
  appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + (permitsProductionAuthority(mode, 'legacy') && eligibility === 'application') + '\n');
} catch {
  console.error('Production preflight failed. Check GitHub provenance and the approved deployment baseline.');
  process.exitCode = 1;
}
