# V3 homepage visits and document scrolling

## Deferred rollout · hold

This procedure applies only to a later independent counter rollout. The proposed portfolio build omits the widget, returns a null count on GET and POST before database access, and needs no visit credentials or migration. Preserve the revised migration and isolated SQL tests separately. No backfill. Hosted checks below remain outstanding before enabling visits. See the [pending owner exception](v3-owner-launch.md#owner-exception-pending).

## Audit before the schema change

The previous print showed the count field from the configured portfolio_views row. The older SQL could seed that row from prior aggregate totals plus archived event rows. The old homepage sent a browser-generated token when analytics was enabled, with separate six-hour token and cooldown timers. The RPC serialized identical tokens, but any caller could rotate its token. Local or Preview builds with production credentials shared that path. There was no environment check, owner exclusion, source limit or bot gate. The old receipt table held submitted identifiers directly until cleanup on another submission. The displayed 309 is historical evidence only. Its component periods, consent coverage and traffic sources cannot be recovered from the number. This review did not query the live database.

## Reading the figure

One V3 homepage visit is the first accepted submission of a random browser token for a calendar day in Africa/Lagos. The public number is the running sum since V3 launch. It measures opted-in homepage visits, not people, unique visitors over the whole period, a six-hour session, project views or PostHog events. The print stays below Open the project archive in Selected Work.

- An initial GET reads the total without creating an ID. Only an eligible response supplies the server day. The visible homepage checks usage analytics, storage and consent again before writing. Permission is optional and separate from replay. Blocked storage, missing scripts, hidden loads, exclusions and requests with insufficient origin information can undercount. A background load needs a visible revisit to qualify.
- A first party 128-bit random token is saved before POST. Successful responses save the day locally. Refresh, route return, strict hydration and concurrent remounts reuse the token or only read. Failed replies can retry with the same token on a later mount. Web Locks serialize simultaneous first tabs where supported. The database primary key on day and browser digest decides whether to increment in the same transaction. The next eligible visit after Lagos midnight rotates the token. An idle tab never adds a visit by timer.
- The unit is one storage profile. Other browsers, clearing storage, private sessions, consent withdrawal followed by reconsent, or racing first tabs without Web Locks can create separate tokens. Withdrawing analytics clears the local receipt through the consent cleanup. It does not undo earlier totals.
- The server enforces a small JSON body, explicit analytics assertion, canonical origin, same-site request context, homepage referrer, token shape and current server day. It excludes common bots and prefetches. Headers and client consent assertions can be imitated. The database accepts up to 60 new browser receipts per source in a clock hour in Lagos. Retries of accepted receipts consume no more capacity and work even after the cap. A new token beyond the cap gets 429 and no receipt. It can retry on a later eligible load after the next hour. Shared networks may still hit this threshold. Distributed traffic can still inflate the metric.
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

### Counting and retry limits

The RPC does not authenticate a person. The server accepts an analytics assertion, not a signed proof of consent. The visible page requests the Lagos day from the API before writing and PostgreSQL checks it independently using the statement timestamp. A successful retry returns the current total even when that source is full. A declined token leaves no new receipt. Treat a scalar SQL NULL without an RPC error as the rate-limit contract (429). Absent or invalid reads and RPC transport/database errors are unavailable (503). A read of zero is valid. Development, Preview and other disabled environments return count null without opening the admin client. Database failures and blocked storage do not invent totals. Test the singleton read and RPC through the actual Data API on a clone, including HTTP representation of a throttled scalar result.

The total counts browser days rather than verified people. Do not use it as an authorization or billing signal. One address may cover a school or office. A 60-browser clock-hour bucket can still exclude a crowd and accepts another burst at the hour boundary. This is a write limit, not a limit on database connections or requests that never complete. Carrier or proxy address changes and deliberately rotated identifiers can still defeat source quotas. A split across midnight can reject a stale POST. A later qualifying load obtains a fresh day.

## Migration audit and stop conditions

**Production hold.** No hosted database was inspected. The reviewed file is [20261230000000_v3_homepage_visits.sql](../../supabase/migrations/20261230000000_v3_homepage_visits.sql). It assumes the earlier two migrations are already reflected in the target. Apply this single file manually after approval. Keep release workflows, Preview and the previous generation outside the process. The [regression script](../../supabase/tests/homepage_visits.sql) is for disposable fixtures only and is never part of the production migration.

### Read-only schema preflight for the owner

Run the following inventory on an independently authorized clone first, then have the database owner compare the intended project's metadata. The existing production data can differ from the tracked history. Keep results with the owner.

```sql
select current_database(), current_user, current_setting('TimeZone'),
       (statement_timestamp() at time zone 'Africa/Lagos')::date as visit_day;
select rolname, rolbypassrls from pg_roles
 where rolname in ('anon','authenticated','service_role',current_user);
select table_schema, table_name, column_name, data_type
  from information_schema.columns
 where (table_schema = 'public' and (table_name like 'portfolio_%' or table_name = 'v3_homepage_total'))
    or table_schema = 'v3_counter'
 order by 1,2,ordinal_position;
select to_regnamespace('v3_counter'), to_regclass('public.v3_homepage_total'),
       to_regprocedure('public.record_portfolio_visit(text,text)');
select p.oid::regprocedure, p.prosecdef, p.proconfig, p.proacl
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('record_v3_homepage_visit','record_portfolio_visit');
```

Stop for a missing role, unexpected privilege inheritance, an exposed v3_counter schema, an existing V3 object or overload, or a project or baseline mismatch. Compare the V2 schema with [the atomic migration](../../supabase/migrations/20261019000000_atomic_portfolio_counter.sql). The older baseline and archived events can be absent on fresh installations. Preserve the historical numbers exactly as found. Never reconstruct a missing baseline from the screen. Check backups and point-in-time recovery before authorizing any change.

The only public V3 relations needed are the singleton total and the invoker RPC. The RPC delegates to a private worker. Its fixed empty search path and schema-qualified relations isolate the owner's rights. Keep its owner a trusted migration account and the private schema out of the Data API. The three tables have RLS enabled. No browser role gets read or execution privileges. The service role may read the total and call the routines. It cannot directly change the total or inspect receipt rows through these grants. The legacy RPC can write arbitrary IDs to its legacy table only. Any compromised service key still carries broad privileges. Keep V3 credentials restricted to the server and do not expose the key to V2 clients.

### Reproducing the database tests

On **fresh, throwaway PostgreSQL** with pgcrypto and Supabase-like roles, execute the historical migrations in timestamp order only when constructing fixtures. Then apply the one proposed file, inspect the zero row, and run the transactional assertions in the SQL test as migration owner. Use an empty V3 day for fixtures. Also send parallel calls over independent connections in autocommit mode. Keep the token constant while varying networks, then vary the token with one network. Check the RPC as service_role, direct writes as service_role and denial for anon and authenticated. Recheck the legacy data and test the old function with a V3-like ID in isolation. Do not run the fixture or concurrency load on an owner project.

### Reversal

Before commit, a failed migration must be rolled back as one transaction. On a name collision, inspect the installed version and its grants before doing anything further. After commit, disable new submissions by withholding V3_VISIT_SECRET through the authorized runtime configuration, then restore the approved V2 application if required. Leave the V3 schema, singleton, receipt and quota records in place. For a database-side emergency stop, an authorized administrator can revoke EXECUTE on public.record_v3_homepage_visit(date,text,text) from service_role, retaining reads. Restore that single grant only after approval and schema-cache verification. Preserve migration history, the stable digest key and any accepted total on a later V3 return. Do not drop objects, reseed, modify legacy grants or blindly replay migrations.

## Owner launch steps

1. Keep the existing production hold. Review the additive V3 SQL on an isolated Supabase instance first. Check the zero row, anonymous access denial, service-role read and RPC, parallel duplicate and distinct tokens and the hourly budget for new browsers. Confirm the legacy totals, event archive, window table, function and BYTEPROWLER_VIEW_KEY remain dedicated to V2. The legacy function only updates its own table and the V3 API rejects its payload.
2. Following separate owner approval, apply only [the reviewed V3 migration](../../supabase/migrations/20261230000000_v3_homepage_visits.sql) once to the intended project. It creates public.v3_homepage_total at zero and private receipt and quota tables. Never copy the old count, reset a live row, run the legacy migrations again or reapply the seed on rollback. Verify the role grants and schema cache. Keep production paused until the owner clears all gates.
3. Confirm NEXT_PUBLIC_SITE_URL exactly matches the canonical HTTPS origin when building. Use production-only SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and a stable random server-only V3_VISIT_SECRET of at least 32 characters. Keep all three out of browser builds and Preview. Rotating the digest key partway through a day can invalidate retries. Missing configuration disables counting. Check the [Vercel runtime variables](https://vercel.com/docs/environment-variables/system-environment-variables) VERCEL=1 and VERCEL_ENV=production. The API checks NODE_ENV=production and also requires VERCEL_TARGET_ENV=production when provided. Development, alternate targets, missing site configuration and Preview fail closed before any database call.
4. Writes require the approved V3 production hostname, runtime gates and a time at or after December 31, 2026 23:00 UTC (January 1, 2027 00:00 Lagos). The first eligible visit increments from zero. The time check cannot deploy or promote a site. A delayed launch starts with the first qualifying production traffic. For a postponed launch keep the secret absent until authorized.
5. Verify owner exclusion first, then with authorization check a consented browser, a refresh and a trip to a case study and back. Verify the old aggregate independently. A return to V2 leaves the V3 total intact. Record hosted evidence against the fresh approved SHA.
