export type Season = "snow" | "fireworks" | "off";

export function seasonAt(now: Date): Season {
  // Recurring civil dates in Lagos, independent of the visitor's timezone.
  const calendar = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos", month: "numeric", day: "numeric",
  });
  const parts = calendar.formatToParts(now);
  const month = Number(parts.find(part => part.type === "month")?.value);
  const day = Number(parts.find(part => part.type === "day")?.value);
  if (month === 1 && day === 1) return "fireworks";
  if ((month === 12 && day >= 24) || (month === 1 && day <= 3)) return "snow";
  return "off";
}

export function currentSeason(): Season {
  if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    const preview = new URLSearchParams(location.search).get("season");
    if (preview === "off" || preview === "snow" || preview === "fireworks") return preview;
  }
  try {
    return seasonAt(new Date());
  } catch {
    return "off";
  }
}
