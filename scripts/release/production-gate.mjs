import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { appendFileSync } from 'node:fs';
import { authorizeProductionRun, classifyProductionChange, deploymentAuthority, permitsProductionAuthority, verifyLaunchMerge } from './production.mjs';
import { validateManifest } from './controller.mjs';
import { launchTag } from './scheduled-launch.mjs';

try {
  const [main, workflowFile, repository] = process.argv.slice(2);
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (event.repository?.full_name !== repository) throw new Error('Unexpected repository');
  const workflow = JSON.parse(readFileSync(workflowFile, 'utf8'));
  const commit = authorizeProductionRun(event, workflow, main);
  const manifest = validateManifest(JSON.parse(readFileSync(new URL('../../deployment/manifest.json', import.meta.url), 'utf8')));
  const mode = deploymentAuthority(process.env.BP_PRODUCTION_AUTHORITY);
  const eligibility = classifyProductionChange(process.cwd(), manifest, process.env.BP_PRODUCTION_BASELINE_SHA, commit);
  const launch = permitsProductionAuthority(mode, 'launch') && eligibility === 'application';
  if (launch) {
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    if (git('rev-parse', 'refs/tags/' + launchTag) !== commit ||
        git('rev-parse', commit + '^1') !== process.env.BP_LAUNCH_MAIN_SHA) {
      throw new Error('Scheduled merge marker or reviewed main checkpoint mismatch');
    }
    verifyLaunchMerge(process.cwd(), manifest, commit, process.env.BP_V3_APPROVED_SHA, {
      ci: event.workflow_run.run_attempt, deploy: process.env.GITHUB_RUN_ATTEMPT,
    });
  }
  appendFileSync(process.env.GITHUB_OUTPUT, 'launch=' + launch + '\n');
  console.log('Production eligibility: ' + eligibility + ' / ' + mode);
  appendFileSync(process.env.GITHUB_OUTPUT, 'commit=' + commit + '\n');
  appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + (launch || permitsProductionAuthority(mode, 'legacy') && eligibility === 'application') + '\n');
} catch {
  console.error('Production preflight failed. Check GitHub provenance and the approved deployment baseline.');
  process.exitCode = 1;
}
