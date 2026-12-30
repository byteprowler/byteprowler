# V3 homepage visits and document scrolling

## Audit before the schema change

The previous print showed the count field from the configured portfolio_views row. The older SQL could seed that row from prior aggregate totals plus archived event rows. The old homepage sent a browser-generated token when analytics was enabled, with separate six-hour token and cooldown timers. The RPC serialized identical tokens, but any caller could rotate its token. Local or Preview builds with production credentials shared that path. There was no environment check, owner exclusion, source limit or bot gate. The old receipt table held submitted identifiers directly until cleanup on another submission. The displayed 309 is historical evidence only. Its component periods, consent coverage and traffic sources cannot be recovered from the number. This review did not query the live database.

## Reading the figure

One V3 homepage visit is the first accepted submission of a random browser token for a calendar day in Africa/Lagos. The public number is the running sum since V3 launch. It measures opted-in homepage visits, not people, unique visitors over the whole period, a six-hour session, project views or PostHog events. The print stays below Open the project archive in Selected Work.

- An initial GET reads the total without creating an ID. Only an eligible response supplies the server day. The visible homepage checks usage analytics, storage and consent again before writing. Permission is optional and separate from replay. Blocked storage, missing scripts, hidden loads, exclusions and requests with insufficient origin information can undercount. A background load needs a visible revisit to qualify.
- A first party 128-bit random token is saved before POST. Successful responses save the day locally. Refresh, route return, strict hydration and concurrent remounts reuse the token or only read. Failed replies can retry with the same token on a later mount. Web Locks serialize simultaneous first tabs where supported. The database primary key on day and browser digest decides whether to increment in the same transaction. The next eligible visit after Lagos midnight rotates the token. An idle tab never adds a visit by timer.
- The unit is one storage profile. Other browsers, clearing storage, private sessions, consent withdrawal followed by reconsent, or racing first tabs without Web Locks can create separate tokens. Withdrawing analytics clears the local receipt through the consent cleanup. It does not undo earlier totals.
- The server enforces a small JSON body, explicit analytics assertion, canonical origin, same-site request context, homepage referrer, token shape and current server day. It excludes common bots and prefetches. Headers and client consent assertions can be imitated. The database caps accepted POST attempts at 60 per source per Lagos day including retries. Shared networks may hit the cap. Distributed traffic can still inflate the metric.
- On the direct [Vercel request path](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for), a single valid x-vercel-forwarded-for address supplies the rate bucket. No fallback to user-controlled forwarding lists. The server separately HMACs the token and network address with the day and purpose before calling Supabase. No raw addresses, user agents, fingerprints or tokens are stored in these counter tables. Digests become ineligible at midnight. The next successful recording transaction prunes expired V3 rows. Quiet periods delay deletion. Keep hosting request logs separate from this policy.
- Failed reads display an unavailable state and failed writes retain the read. No synthetic count, cacheable tracking response or browser database credentials. GET never increments.

## Local and Preview review

Start the normal development server and open /#projects. Local builds and Vercel Preview use a neutral unavailable state. Check GET /api/view for a null count and no day. An opted-in reload must make no counter POST and create no V3 token there. Use the Network panel’s local response override for /api/view with JSON `{"count":309,"day":null}` to check layout, then remove the override. This fixture cannot enable writes. Check 0, 1, long counts and a 503 on a narrow device and desktop. For isolated assertions run `pnpm exec vitest run --dir src view-api ViewCounter privacyConsent`. Scope discovery to src to avoid historical review checkouts.

Scroll from the cream masthead through the navy print. Chromium and WebKit can draw an 8px cobalt thumb with 3px corners and suppress the buttons. Firefox uses the native thin width and two colors. OS overlays may hide the bar until scrolling. Try Page Down, touch and high contrast, then open Index and the privacy panel at short heights. Root styles exclude forced colors, stop color inheritance at body and leave the selection panel’s own rules in place.

## Private browser exclusion

Use the canonical production HTTPS origin in each browser profile. Start on /privacy before visiting the homepage. In that tab’s developer console set the following host-only preference.

```js
document.cookie = "__Host-v3-skip=1; Max-Age=31536000; Path=/; Secure; SameSite=Strict"
```

Reload and check a homepage GET still reads the total with a null day. A direct write must return 403. This preference only skips this counter, carries no credentials and lasts up to a year or until site data is cleared. Renew on new devices. Remove it with `document.cookie = "__Host-v3-skip=; Max-Age=0; Path=/; Secure; SameSite=Strict"`. Rejecting optional analytics also keeps the browser out.

## Owner launch steps

1. Keep the existing production hold. Review the additive V3 SQL on an isolated Supabase instance first. Check the zero row, anonymous access denial, service-role read and RPC, parallel duplicate and distinct tokens and the daily cap. Confirm the legacy totals, event archive, window table, function and BYTEPROWLER_VIEW_KEY remain dedicated to V2. The legacy function only updates its own table and the V3 API rejects its payload.
2. Following separate owner approval, apply only [the reviewed V3 migration](../../supabase/migrations/20261230000000_v3_homepage_visits.sql) once to the intended project. It creates public.v3_homepage_total at zero and private receipt and quota tables. Never copy the old count, reset a live row, run the legacy migrations again or reapply the seed on rollback. Verify the role grants and schema cache. Keep production paused until the owner clears all gates.
3. Confirm NEXT_PUBLIC_SITE_URL exactly matches the canonical HTTPS origin when building. Use production-only SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and a stable random server-only V3_VISIT_SECRET of at least 32 characters. Keep all three out of browser builds and Preview. Rotating the digest key partway through a day can invalidate retries. Missing configuration disables counting. Check the [Vercel runtime variables](https://vercel.com/docs/environment-variables/system-environment-variables) VERCEL=1 and VERCEL_ENV=production.
4. Writes require the approved V3 production hostname, runtime gates and a time at or after December 31, 2026 23:00 UTC (January 1, 2027 00:00 Lagos). The first eligible visit increments from zero. The time check cannot deploy or promote a site. A delayed launch starts with the first qualifying production traffic. For a postponed launch keep the secret absent until authorized.
5. Verify owner exclusion first, then with authorization check a consented browser, a refresh and a trip to a case study and back. Verify the old aggregate independently. A return to V2 leaves the V3 total intact. Record hosted evidence against the fresh approved SHA.
