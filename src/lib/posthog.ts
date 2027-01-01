import { clearLegacyAnalyticsStorage, getConsent } from "./privacyConsent";
import type { PostHog } from "posthog-js";
import { getProjectBySlug, projects } from "./projects";
import { resumeProfiles } from "./content/resumeProfiles";

const APP = "byteprowler-portfolio";
const PRODUCTION_HOST = "byteprowler.vercel.app";
type Properties = Record<string, string | number | boolean | string[] | undefined>;
type ResumeEventName = "resume_protocol_opened" | "resume_role_selected" | "resume_focus_selected" |
  "resume_recommendation_generated" | "resume_download_clicked" | "resume_protocol_closed";
type EventName = ResumeEventName | "$pageview" | "portfolio_project_viewed" | "portfolio_github_clicked" |
  "portfolio_live_project_clicked" | "portfolio_contact_started" | "portfolio_contact_submitted" |
  "portfolio_resume_viewed" | "portfolio_resume_download_requested" | "portfolio_external_link_clicked" |
  "portfolio_activity_refreshed" | "press_aligned" | "sheet_reversed";

const eventNames = new Set<string>([
  "$pageview", "portfolio_project_viewed", "portfolio_github_clicked", "portfolio_live_project_clicked",
  "portfolio_contact_started", "portfolio_contact_submitted", "portfolio_resume_viewed", "portfolio_resume_download_requested",
  "portfolio_external_link_clicked", "portfolio_activity_refreshed", "resume_protocol_opened", "resume_role_selected",
  "resume_focus_selected", "resume_recommendation_generated", "resume_download_clicked", "resume_protocol_closed", "press_aligned", "sheet_reversed",
]);

function allowedField(key: string, value: unknown) {
  switch (key) {
    case "project_slug": return typeof value === "string" && Boolean(getProjectBySlug(value));
    case "project_title": return projects.some(project => project.title === value);
    case "project_category": return value === "uncategorized" || projects.some(project => project.category === value);
    case "project_status": return projects.some(project => project.status === value);
    case "destination_host": return typeof value === "string" && /^[a-z0-9.-]{1,253}$/.test(value);
    case "activity_type": return ["discord", "github", "anilist", "music"].some(item => item === value);
    case "recommendedResumeId": case "resume_id": return resumeProfiles.some(profile => profile.id === value);
    case "source": return ["hero", "contact", "footer", "unknown", "direct_link"].some(item => item === value);
    case "step": return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 3;
    case "count": case "focusCount": return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 8;
    case "hadRecommendation": return typeof value === "boolean";
    default: return false;
  }
}
const sdkFields = new Set([
  "distinct_id", "$device_id", "$session_id", "$window_id", "$lib", "$lib_version",
  "$geoip_disable", "$process_person_profile",
]);

let loading: Promise<PostHog | null> | undefined;
let client: PostHog | null = null;
let mode: boolean | undefined;
let generation = 0;
let routeSettled = true;
let recording = false;
const outbound = new Map<AbortController, boolean>();
let lastPage: string | undefined;

function configured() {
  return typeof window !== "undefined" && process.env.NODE_ENV === "production" &&
    window.location.hostname === PRODUCTION_HOST &&
    process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview" &&
    process.env.NEXT_PUBLIC_VERCEL_ENV !== "development" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}

export function analyticsEnabled() {
  return configured() && getConsent()?.analytics === true;
}
export function publicPage(path: string) {
  const pathname = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (["/", "/projects", "/tech-arsenal", "/portfolio", "/lab", "/lab/artefact", "/lab/type-gravity", "/lab/material-studies", "/privacy"].includes(pathname)) return pathname;
  if (pathname.startsWith("/projects/") && getProjectBySlug(pathname.slice(10))) return pathname;
  return null;
}

export function filterEventProperties(properties: Record<string, unknown>) {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (sdkFields.has(key) || allowedField(key, value)) result[key] = value;
  }
  // Strip query/hash/referrer and person properties, including SDK-added defaults.
  const path = typeof properties.$pathname === "string" ? publicPage(properties.$pathname) : null;
  if (path) {
    result.$pathname = path;
    result.$current_url = `https://${PRODUCTION_HOST}${path}`;
  }
  result.app = APP;
  result.host = PRODUCTION_HOST;
  result.$geoip_disable = true;
  return result;
}

function eligibleForReplay() {
  return analyticsEnabled() && getConsent()?.sessionReplay === true && routeSettled &&
    window.location.pathname === "/" && !window.location.search && !window.location.hash;
}

function abortOutbound(replayOnly: boolean) {
  for (const [controller, replay] of outbound) {
    if (!replayOnly || replay) { controller.abort(); outbound.delete(controller); }
  }
}

function syncRecording() {
  if (!client || !mode) return;
  const shouldRecord = eligibleForReplay();
  if (shouldRecord === recording) return;
  recording = shouldRecord;
  if (!shouldRecord) abortOutbound(true);
  try {
    if (shouldRecord) client.startSessionRecording();
    else client.stopSessionRecording();
  } catch { recording = false; }
}

export function setAnalyticsRouteSettled(settled: boolean) {
  routeSettled = settled;
  syncRecording();
}

export function reconcileAnalytics() {
  const granted = analyticsEnabled();
  const replay = getConsent()?.sessionReplay === true;
  if (!getConsent()?.analytics) clearLegacyAnalyticsStorage();
  if (granted && mode === replay) { syncRecording(); return; }
  generation += 1;
  mode = granted ? replay : undefined;
  abortOutbound(false);
  const previous = client;
  client = null;
  loading = undefined;
  recording = false;
  if (!granted) lastPage = undefined;
  if (previous) {
    try { previous.stopSessionRecording(); } catch { /* The generation gate is already closed. */ }
    try { void previous.shutdown().catch(() => {}); } catch { /* No outbound queue belongs to the SDK. */ }
  }
  if (granted) void initAnalytics();
}

function transmit(origin: string, token: string, event: string, properties: Record<string, unknown>, replay: boolean) {
  const controller = new AbortController();
  outbound.set(controller, replay);
  const timestamp = new Date().toISOString();
  const payload = replay
    ? { api_key: token, sent_at: timestamp, batch: [{ event, properties, timestamp }] }
    : { api_key: token, event, distinct_id: properties.distinct_id, timestamp, properties };
  void fetch(new URL(replay ? "/s/" : "/i/v0/e/", origin), {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal: controller.signal,
  }).catch(() => {}).finally(() => outbound.delete(controller));
}

function initAnalytics(): Promise<PostHog | null> {
  if (!analyticsEnabled()) return Promise.resolve(null);
  if (loading) return loading;
  const replay = getConsent()?.sessionReplay === true;
  mode = replay;
  const stamp = ++generation;
  const sdkModule = replay ? import("posthog-js/full/no-external") : import("posthog-js");
  loading = sdkModule.then(({ default: sdk }) => {
    if (stamp !== generation || !analyticsEnabled() || replay !== (getConsent()?.sessionReplay === true)) return null;
    const parsed = new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com");
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return null;
    const token = process.env.NEXT_PUBLIC_POSTHOG_KEY!;
    const result = sdk.init(token, {
      api_host: parsed.origin,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_heatmaps: false,
      capture_performance: false,
      persistence: "memory",
      disable_persistence: true,
      request_batching: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_conversations: true,
      disable_product_tours: true,
      disable_external_dependency_loading: true,
      person_profiles: "never",
      advanced_disable_flags: !replay,
      advanced_disable_feature_flags: true,
      advanced_disable_feature_flags_on_first_load: true,
      enable_recording_console_log: false,
      save_campaign_params: false,
      save_referrer: false,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "*",
        maskTextFn: () => "•••",
        maskAllElementAttributes: true,
        blockSelector: "[data-private], form, iframe, canvas, video",
        recordHeaders: false,
        recordBody: false,
        recordCrossOriginIframes: false,
        captureCanvas: { recordCanvas: false },
        captureJsonLd: false,
        maskCapturedNetworkRequestFn: request => Object.prototype.hasOwnProperty.call(request, "entryType") ? null
          : { name: "https://" + PRODUCTION_HOST + "/", entryType: "resource", startTime: 0, duration: 0 },
      },
      before_send: event => {
        if (!event || stamp !== generation || !analyticsEnabled()) return null;
        const props = event.properties || {};
        if (event.event === "$snapshot" && replay && eligibleForReplay()) {
          const safe = { $snapshot_data: props.$snapshot_data, $session_id: props.$session_id, $window_id: props.$window_id,
            distinct_id: props.distinct_id, $lib: props.$lib, $lib_version: props.$lib_version, $geoip_disable: true };
          if (safe.$snapshot_data && safe.$session_id && safe.distinct_id) transmit(parsed.origin, token, event.event, safe, true);
        } else if (eventNames.has(event.event) && props.distinct_id) {
          transmit(parsed.origin, token, event.event, { ...filterEventProperties(props), $process_person_profile: false }, false);
        }
        return null;
      },
      loaded: sdkClient => sdkClient.register({ app: APP, host: PRODUCTION_HOST }),
    }, stamp === 1 ? "byteprowler" : `byteprowler_${stamp}`) || null;
    client = result;
    syncRecording();
    return result;
  }).catch(() => null);
  return loading;
}
export function capturePortfolioEvent(event: EventName, properties: Properties = {}, pagePath?: string) {
  if (!analyticsEnabled()) return;
  const safe: Properties = {};
  for (const [key, value] of Object.entries(properties)) if (allowedField(key, value)) safe[key] = value;
  const pathname = publicPage(pagePath || window.location.pathname);
  if (!pathname) return;
  const pending = initAnalytics();
  const stamp = generation;
  void pending.then(client => {
    if (!analyticsEnabled() || generation !== stamp) return;
    client?.capture(event, { ...safe, app: APP, host: PRODUCTION_HOST, $pathname: pathname });
  }).catch(() => { /* Analytics must not affect the visitor's action. */ });
}

export function trackPortfolioPage(path: string) {
  const pathname = publicPage(path);
  if (!analyticsEnabled() || !pathname) { lastPage = undefined; return; }
  if (lastPage === pathname) return;
  lastPage = pathname;
  // The capture helper records the current public pathname, without query strings.
  capturePortfolioEvent("$pageview", {}, pathname);
  const project = pathname.startsWith("/projects/") ? getProjectBySlug(pathname.slice(10)) : undefined;
  if (project) capturePortfolioEvent("portfolio_project_viewed", {
    project_slug: project.slug, project_title: project.title,
    project_category: project.category || "uncategorized", project_status: project.status,
  }, pathname);
}

export function captureResumeEvent(event: ResumeEventName, properties: Properties = {}) {
  capturePortfolioEvent(event, properties);
}

export function trackProjectLink(kind: "github" | "live", project: { slug: string; title: string }, href: string) {
  capturePortfolioEvent(kind === "github" ? "portfolio_github_clicked" : "portfolio_live_project_clicked", {
    project_slug: project.slug, project_title: project.title,
    ...(kind === "live" ? { destination_host: destinationHost(href) } : {}),
  });
}

export function destinationHost(href: string) {
  try { const url = new URL(href); return ["https:", "http:"].includes(url.protocol) ? url.hostname : undefined; }
  catch { return undefined; }
}

export function trackPortfolioLink(event: MouseEvent) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!anchor || anchor.dataset.portfolioTracked) return;
  try {
    const url = new URL(anchor.href, window.location.origin);
    if (!["http:", "https:"].includes(url.protocol)) return;
    if (url.origin === window.location.origin && /^\/resumes\/[^/]+\.pdf$|^\/resume\.pdf$/.test(url.pathname)) {
      capturePortfolioEvent(anchor.hasAttribute("download") ? "portfolio_resume_download_requested" : "portfolio_resume_viewed", {
        source: "direct_link",
      });
    } else if (url.origin !== window.location.origin) {
      capturePortfolioEvent("portfolio_external_link_clicked", { destination_host: url.hostname });
    }
  } catch { /* Malformed links must not affect navigation. */ }
}
