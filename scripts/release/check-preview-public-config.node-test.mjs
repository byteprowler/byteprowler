import assert from 'node:assert/strict';
import test from 'node:test';
import { invalidPreviewPublicKeys } from './check-preview-public-config.mjs';

test('preview scan exceptions accept only the public configuration contract', () => {
  assert.deepEqual(invalidPreviewPublicKeys({}), []);
  assert.deepEqual(invalidPreviewPublicKeys({
    NEXT_PUBLIC_POSTHOG_HOST: 'https://us.i.posthog.com',
    LASTFM_USERNAME: 'byteprowler',
    NEXT_PUBLIC_DISCORD_USER_ID: '123456789012345678',
  }), []);
});

test('invalid public settings are reported by key without reproducing the value', () => {
  assert.deepEqual(invalidPreviewPublicKeys({
    NEXT_PUBLIC_POSTHOG_HOST: 'https://us.i.posthog.com/?test=synthetic',
    LASTFM_USERNAME: 'synthetic-unapproved-account',
    NEXT_PUBLIC_DISCORD_USER_ID: '99999999999999999999',
  }), ['NEXT_PUBLIC_POSTHOG_HOST', 'LASTFM_USERNAME', 'NEXT_PUBLIC_DISCORD_USER_ID']);
});
