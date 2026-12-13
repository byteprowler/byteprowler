export function deploymentPlan(target) {
  switch (target.provider) {
    case 'vercel':
      return [['vercel','pull','--yes','--environment=' + (target.role === 'production' ? 'production' : 'preview')],
        ['vercel','build',...(target.role === 'production' ? ['--prod'] : [])],
        ['vercel','deploy','--prebuilt',...(target.role === 'production' ? ['--prod','--skip-domain'] : [])]];
    case 'netlify':
      return [['netlify','deploy','--build',...(target.role === 'historical' ? ['--prod'] : [])]];
    case 'cloudflare-pages':
      return [['wrangler','pages','deploy',target.output]];
    case 'cloudflare-workers':
      return [['wrangler','deploy']];
    default:
      throw new Error('Unsupported provider');
  }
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

// Validate the resolved values, as distinct configuration keys can resolve to
// the same project. The identifiers are deliberately absent from errors.
export function verifyProjectIsolation(branch, target, resolved, production) {
  const valid = identity => identity && typeof identity.id === 'string' &&
    /^[a-zA-Z0-9_-]{1,160}$/.test(identity.id);
  if (production?.provider !== 'vercel' || !valid(production) ||
      resolved?.provider !== target.provider || !valid(resolved)) throw new Error('Provider identity unavailable');
  const same = resolved.provider === production.provider && resolved.id === production.id;
  if ((branch === 'main') !== same || (branch === 'main') !== (target.role === 'production')) {
    throw new Error('Provider project isolation failed');
  }
}
