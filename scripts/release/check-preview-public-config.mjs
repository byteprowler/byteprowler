import { pathToFileURL } from 'node:url';

const publicValues = {
  NEXT_PUBLIC_POSTHOG_HOST: value => /^https:\/\/(?:us|eu)\.i\.posthog\.com\/?$/.test(value),
  LASTFM_USERNAME: value => value === 'byteprowler',
  NEXT_PUBLIC_DISCORD_USER_ID: value => /^[1-9]\d{16,19}$/.test(value) && BigInt(value) <= 2n ** 64n - 1n,
};

export function invalidPreviewPublicKeys(config) {
  return Object.entries(publicValues).filter(([key, accepts]) => {
    const value = config[key];
    return value !== undefined && value !== '' && !accepts(value);
  }).map(([key]) => key);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const invalid = invalidPreviewPublicKeys(process.env);
  if (invalid.length) {
    console.error('Unexpected public Netlify preview configuration for: ' + invalid.join(', '));
    process.exitCode = 1;
  }
}
