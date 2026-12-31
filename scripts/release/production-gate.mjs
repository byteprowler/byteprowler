import { appendFileSync, readFileSync } from 'node:fs';
import { authorizeProductionRun, classifyProductionChange, deploymentAuthority, permitsProductionAuthority } from './production.mjs';
import { validateManifest } from './controller.mjs';
import { checkOwnerLaunch } from './owner-launch.mjs';

try {
  const [main, repository] = process.argv.slice(2);
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (event.repository?.full_name !== repository) throw new Error('Unexpected repository');
  const commit = authorizeProductionRun(event, process.env, main);
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url), 'utf8')));
  const mode = deploymentAuthority(process.env.BP_PRODUCTION_AUTHORITY);
  const eligibility = classifyProductionChange(process.cwd(), manifest, process.env.BP_PRODUCTION_BASELINE_SHA, commit);
  const launch = permitsProductionAuthority(mode, 'launch') && eligibility === 'application';
  if (launch) await checkOwnerLaunch(commit);
  appendFileSync(process.env.GITHUB_OUTPUT, 'launch=' + launch + '\n');
  console.log('Production eligibility: ' + eligibility + ' / ' + mode);
  appendFileSync(process.env.GITHUB_OUTPUT, 'commit=' + commit + '\n');
  appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + launch + '\n');
} catch {
  console.error('Production preflight failed. Check GitHub provenance and the approved deployment baseline.');
  process.exitCode = 1;
}
