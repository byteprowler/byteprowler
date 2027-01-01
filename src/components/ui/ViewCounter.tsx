import { getConsent, usePrivacyConsent, visitKey } from "@/lib/privacyConsent";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Eye } from "lucide-react";

function visitToken(day: string) {
  const stored = localStorage.getItem(visitKey);
  if (stored?.startsWith(day + ":") && /^[a-f0-9]{32}$/.test(stored.slice(11))) return stored.slice(11);
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
  localStorage.setItem(visitKey, day + ":" + token);
  return token;
}

export default function ViewCounter({ variant = "terminal" }: { variant?: "terminal" | "print" }) {
  const [views, setViews] = useState<number | null>(null);
  const [hasError, setHasError] = useState(false);
  const { pathname } = useRouter();
  const { consent, ready } = usePrivacyConsent();
  const mayCount = consent?.analytics === true;

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function syncCounter() {
      try {
        const response = await fetch("/api/view", { method: "GET", signal });
        if (!response.ok) throw new Error();
        const { count, day } = await response.json();
        if (signal.aborted) return;
        if (!Number.isSafeInteger(count) || count < 0) throw new Error();
        setViews(count);
        setHasError(false);
        if (!mayCount || pathname !== "/" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;

        async function record() {
          if (signal.aborted || !getConsent()?.analytics || document.visibilityState !== "visible") return;
          if (localStorage.getItem(visitKey + "_counted") === day) return;
          const token = visitToken(day);
          const result = await fetch("/api/view", {
            method: "POST", signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ day, token, pagePath: "/", analytics: true }),
          });
          if (!result.ok) return;
          const update = await result.json();
          if (signal.aborted || !getConsent()?.analytics) return;
          if (Number.isSafeInteger(update.count) && update.count >= count) {
            setViews(update.count);
            localStorage.setItem(visitKey + "_counted", day);
          }
        }
        // Serialize first visits across tabs where available. Postgres owns deduplication.
        if (navigator.locks) await navigator.locks.request(visitKey, record);
        else await record();
      } catch {
        // A failed write or blocked storage leaves the last successful read intact.
        if (!signal.aborted) setHasError(true);
      }
    }

    void syncCounter();
    return () => controller.abort();
  }, [ready, mayCount, pathname]);

  const padViews = views !== null ? String(views).padStart(6, "0") : "------";

  if (variant === "print") {
    if (views === null) return <span>{hasError ? "Homepage visits unavailable" : "V3 homepage visits"}</span>;
    return <span>
      {views.toLocaleString("en-US")} V3 homepage {views === 1 ? "visit" : "visits"}<br />
      <small>Opted-in browsers · once per day</small>
    </span>;
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 border border-neon-lime/15 bg-black/60 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-sm font-mono text-[10px] sm:text-[11px] uppercase select-none transition-all duration-300 neon-border-lime">
      <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-neon-lime animate-pulse shrink-0" />
      <span className="text-gray-400 font-bold tracking-widest text-[10px] sm:text-[10px] max-[440px]:hidden">V3 HOME:</span>
      {hasError && views === null ? (
        <span className="text-red-500 font-black tracking-wider text-[10px] sm:text-[11px] bg-red-950/20 px-1 rounded-sm">
          LINK_ERR
        </span>
      ) : views === null ? (
        <span className="text-neon-lime/40 animate-pulse font-bold tracking-widest text-[10px] sm:text-[11px]">
          CONNECTING...
        </span>
      ) : (
        <span className="text-neon-lime font-black tracking-wider neon-glow-lime text-[10px] sm:text-[11px]">
          {padViews}
        </span>
      )}
    </div>
  );
}
