import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import type { NextApiRequest, NextApiResponse } from "next";
import { isHomepageCountingEnabled, SITE_URL } from "../../lib/site";
import { getSupabaseAdmin } from "../../lib/supabaseAdmin";

const launch = Date.parse("2026-12-31T23:00:00Z");
const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos" });
const bots = /bot|crawler|spider|headless|lighthouse|preview|prerender|monitor|curl|wget|python|facebookexternalhit|slurp|pagespeed/i;

function eligible(req: NextApiRequest) {
  const headers = req.headers;
  if (req.cookies["__Host-v3-skip"] === "1" || !headers["user-agent"] || bots.test(headers["user-agent"])) return false;
  if (/prefetch|prerender/i.test(`${headers.purpose} ${headers["sec-purpose"]}`)) return false;
  if (headers["sec-fetch-site"] && headers["sec-fetch-site"] !== "same-origin") return false;
  try {
    const source = new URL(headers.referer || "");
    return source.origin === SITE_URL && source.pathname === "/";
  } catch {
    return false;
  }
}

function readCount(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error("Invalid total");
  return value;
}

export const config = { api: { bodyParser: { sizeLimit: "1kb" } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ message: "METHOD_NOT_ALLOWED" });
  }

  if (!isHomepageCountingEnabled()) return res.status(200).json({ count: null });

  const secret = process.env.V3_VISIT_SECRET;
  const now = Date.now();
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV !== "production" || process.env.VERCEL !== "1" || process.env.VERCEL_ENV !== "production" ||
      (process.env.VERCEL_TARGET_ENV && process.env.VERCEL_TARGET_ENV !== "production") ||
      !origin || origin !== SITE_URL ||
      req.headers.host !== new URL(SITE_URL).host || now < launch || !secret || secret.length < 32) {
    return res.status(200).json({ count: null });
  }

  const day = calendar.format(now);
  const forwarded = req.headers["x-vercel-forwarded-for"];
  const address = typeof forwarded === "string" ? forwarded : "";
  const canRecord = eligible(req) && isIP(address) !== 0;
  const write = req.method === "POST";
  if (write) {
    if (!canRecord || req.headers.origin !== SITE_URL) return res.status(403).json({ message: "EXCLUDED" });
    const body = req.body;
    if (req.headers["content-type"]?.split(";")[0] !== "application/json" ||
        !body || body.analytics !== true || body.day !== day || body.pagePath !== "/" ||
        typeof body.token !== "string" || !/^[a-f0-9]{32}$/.test(body.token) || Object.keys(body).length !== 4) {
      return res.status(400).json({ message: "INVALID_VIEW_REQUEST" });
    }
  }

  try {
    const db = getSupabaseAdmin();
    if (!db) throw new Error("Missing database");
    if (!write) {
      const { data, error } = await db.from("v3_homepage_total").select("count").single();
      if (error) throw error;
      return res.status(200).json({ count: readCount(data?.count), day: canRecord ? day : null });
    }

    // Domain separation keeps rate limits independent of the browser receipt.
    const digest = (kind: string, value: string) =>
      createHmac("sha256", secret).update(`v3:${kind}:${day}:${value}`).digest("hex");
    const { data, error } = await db.rpc("record_v3_homepage_visit", {
      visit_day: day,
      browser_hash: digest("browser", req.body.token),
      source_hash: digest("limit", address),
    });
    if (error) throw error;
    if (data === null) return res.status(429).json({ message: "LIMIT_REACHED" });
    return res.status(200).json({ count: readCount(data) });
  } catch {
    return res.status(503).json({ message: "VIEW_SIGNAL_UNAVAILABLE" });
  }
}
