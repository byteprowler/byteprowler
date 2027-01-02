const sha = /^[a-f0-9]{40}$/;
const deploymentId = /^dpl_[A-Za-z0-9]+$/;

export function assertEligible(env) {
  if (!['push', 'workflow_dispatch'].includes(env.GITHUB_EVENT_NAME) ||
      env.GITHUB_REPOSITORY !== 'byteprowler/byteprowler' || env.GITHUB_REF !== 'refs/heads/main' ||
      env.GITHUB_REF_PROTECTED !== 'true' || env.CI_RESULT !== 'success' ||
      !sha.test(env.GITHUB_SHA ?? '')) {
    throw new Error('Only successful CI on protected main can deploy V3');
  }
  if (!env.VERCEL_TOKEN || !env.VERCEL_ORG_ID || !/^prj_[A-Za-z0-9]+$/.test(env.VERCEL_PROJECT_ID ?? '') ||
      !env.GH_TOKEN || !/^\d+$/.test(env.GITHUB_RUN_ID) || !/^\d+$/.test(env.GITHUB_RUN_ATTEMPT)) {
    throw new Error('Missing GitHub run or Vercel project credentials');
  }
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
  if (!/^[a-z0-9-]+\.vercel\.app$/.test(deployment.url)) {
    throw new Error('Unexpected Vercel deployment origin');
  }
  return { id: deployment.id, origin: origin.origin };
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

export async function verifyDeployment(origin, paths, request = fetch, expectedRevision) {
  for (const path of paths) {
    const url = new URL(path, origin);
    if (url.origin !== origin) throw new Error('Invalid health check host');
    const response = await request(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
    if (response.status !== 200) throw new Error('Deployment health check failed');
    if (expectedRevision && response.headers.get('x-byteprowler-revision') !== expectedRevision) {
      throw new Error('Deployment revision mismatch');
    }
    if (path === '/google1ab91fb4cfeffaae.html' &&
        (await response.text()).trimEnd() !== 'google-site-verification: google1ab91fb4cfeffaae.html') {
      throw new Error('Verification asset mismatch');
    }
    await response.body?.cancel().catch(() => {});
  }
}
