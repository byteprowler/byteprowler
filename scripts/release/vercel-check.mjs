import { requireProductionCheckpoint, verifyVercelArtifact, vercelProductionReader } from './production.mjs';
import { verifyDeployment } from './providers.mjs';

try {
  const [mode, reference] = process.argv.slice(2);
  const token = process.env.VERCEL_TOKEN;
  const team = process.env.VERCEL_ORG_ID;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const expectedProject = process.env.BP_PRODUCTION_VERCEL_PROJECT;
  if (!token || !team || !projectId || projectId !== expectedProject) throw new Error('Project authorization failed');
  const domain = 'byteprowler.vercel.app';
  const reader = vercelProductionReader(async path => {
    const url = new URL(path, 'https://api.vercel.com');
    // Vercel personal IDs are linked by the CLI; team-scoped reads require teamId.
    if (team.startsWith('team_')) url.searchParams.set('teamId', team);
    const res = await fetch(url, { headers: { Authorization: 'Bearer ' + token },
      redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error('Vercel readback unavailable');
    return res.json();
  }, domain);
  if (mode === 'baseline') {
    const id = process.env.BP_PRODUCTION_BASELINE_DEPLOYMENT;
    if (!/^[a-f0-9]{40}$/.test(process.env.BP_PRODUCTION_BASELINE_SHA ?? '')) throw new Error('Missing production source checkpoint');
    requireProductionCheckpoint(await reader.alias(), await reader.deployment(id), { id, projectId, sourceCommit: process.env.BP_PRODUCTION_BASELINE_SHA });
  } else if (mode === 'staged' || mode === 'live') {
    const artifact = verifyVercelArtifact(await reader.deployment(reference), {
      projectId, sourceCommit: process.env.BP_SOURCE_COMMIT,
      digest: process.env.BP_ARTIFACT_DIGEST, operation: process.env.BP_OPERATION,
    });
    if (mode === 'live') {
      const alias = await reader.alias();
      if (alias.deploymentId !== artifact.id || alias.projectId !== projectId) throw new Error('Production alias readback mismatch');
    }
    const paths = process.env.BP_V3_LAUNCH === 'true'
      ? ['/', '/projects', '/privacy', '/google1ab91fb4cfeffaae.html']
      : ['/'];
    await verifyDeployment(mode === 'live' ? 'https://' + domain : artifact.origin, paths);
  } else {
    throw new Error('Unsupported check');
  }
} catch {
  console.error('Vercel identity or health verification failed; inspect the operation before retrying.');
  process.exitCode = 1;
}
