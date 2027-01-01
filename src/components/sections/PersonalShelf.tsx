import EditorialWords from "@/components/v3/EditorialWords";
import { Button, Feedback } from "@/components/v3/Controls";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchFavoriteAnime, fetchAniListActivity } from "@/lib/anilist";
import { fetchMusicActivity, listeningNote } from "@/lib/music";
import type { GithubActivity } from "@/lib/github";
import type { DiscordPresenceResponse } from "@/lib/discordPresence";
import { siteSettings } from "@/lib/content/siteSettings";
import styles from "@/styles/identity.module.css";

const sources = ["AniList", "Listening", "Code", "Presence"] as const;
type Source = typeof sources[number];
type ShelfItem = { id: string; title: string; note: string; url?: string };
type ShelfResult = { state: "ready" | "unconfigured" | "offline"; items: ShelfItem[] };

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error("Source unavailable");
  return response.json();
}

async function readShelf(source: Source, signal: AbortSignal): Promise<ShelfResult> {
  if (source === "AniList") {
    if (!siteSettings.anilistUsername?.trim()) return { state: "unconfigured", items: [] };
    const rows = await fetchAniListActivity(siteSettings.anilistUsername, 5, undefined, signal);
    return { state: "ready", items: rows.map(row => ({
      id: row.id, title: row.title, url: row.url,
      note: [row.mediaType === "MANGA" ? "Manga" : "Anime", [row.action, row.progress].filter(Boolean).join(" ")].join(" · "),
    })) };
  }
  if (source === "Listening") {
    const data = await fetchMusicActivity(signal);
    return { state: data.configured ? "ready" : "unconfigured", items: data.tracks.map(track => ({
      id: track.id, title: track.title, note: listeningNote(track), url: track.trackUrl,
    })) };
  }
  if (source === "Code") {
    const data = await request<{ configured: boolean; activities: GithubActivity[] }>("/api/github/activity", signal);
    return { state: data.configured ? "ready" : "unconfigured", items: (data.activities ?? []).map(row => ({ id: row.id, title: row.repo, note: row.action, url: row.url })) };
  }
  const data = await request<DiscordPresenceResponse>("/api/discord/presence", signal);
  const status = data.presence?.status;
  const labels = { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" };
  return {
    state: !data.configured ? "unconfigured" : !status || status === "unknown" ? "offline" : "ready",
    items: status && status !== "unknown" ? [{ id: "presence", title: "Discord status", note: labels[status], url: siteSettings.discordUserId ? siteSettings.discordUrl : undefined }] : [],
  };
}

function LiveShelf({ source }: { source: Source }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["identity-shelf", source], queryFn: ({ signal }) => readShelf(source, signal), staleTime: 60_000, retry: false,
  });
  return <div>
    {isPending && <Feedback tone="loading">Checking {source.toLowerCase()} activity…</Feedback>}
    {(isError || data?.state === "offline") && <Feedback tone="unavailable">{data?.items.length ? "Showing cached activity. Refresh is temporarily unavailable." : "Live activity is temporarily unavailable."}</Feedback>}
    {data?.state === "unconfigured" && <Feedback tone="unavailable">This live source is currently unavailable.</Feedback>}
    {data?.state === "ready" && (data.items.length ? <ul className={styles.activity}>
      {data.items.map(item => <li key={item.id}>
        {item.url ? <a href={item.url}>{item.title} ↗</a> : <strong>{item.title}</strong>}
        <span>{item.note}</span>
      </li>)}
    </ul> : <Feedback tone="empty">No recent activity.</Feedback>)}
  </div>;
}

export default function PersonalShelf() {
  const [active, setActive] = useState<Source | null>(null);
  const username = siteSettings.anilistUsername?.trim() ?? "";
  const favourites = useQuery({
    queryKey: ["identity-shelf", "favourites", username],
    queryFn: ({ signal }) => fetchFavoriteAnime(username, { limit: 4, signal }),
    enabled: active === null && Boolean(username),
    staleTime: 15 * 60_000,
    retry: false,
  });
  return <section id="anime" className={`${styles.section} ${styles.shelf}`} aria-labelledby="shelf-title">
    <div><p className={styles.eyebrow}>Interests</p><h2 data-editorial="parts" id="shelf-title"><EditorialWords>Off the clock</EditorialWords></h2>
      <div role="group" aria-label="Personal shelf sources" className={styles.shelfChoices}>
        {sources.map(source => <Button key={source} aria-pressed={active === source} aria-controls="shelf-reading" onClick={() => setActive(current => current === source ? null : source)}>{source}</Button>)}
      </div>
    </div>
    <div id="shelf-reading" className={styles.shelfReading}>
      <h3>{active === "AniList" ? "Recent anime and manga activity" : active === "Listening" ? "Recent listening activity" : active ?? "Personal favourites"}</h3>
      {active === null && (favourites.data?.length ? <ul className={styles.activity}>
        {favourites.data.map(anime => <li key={anime.id}><a target="_blank" href={anime.siteUrl}>{anime.title.english || anime.title.romaji} ↗</a></li>)}
      </ul> : !username || favourites.isError ? <Feedback tone="unavailable">AniList favourites are currently unavailable.</Feedback>
        : favourites.isPending ? <Feedback tone="loading">Loading AniList favourites…</Feedback>
        : <Feedback tone="empty">No public anime favourites.</Feedback>)}
      {active && <LiveShelf source={active} />}
      {active === "Listening" && <a target="_blank" href={siteSettings.music.profileUrl}>ListenBrainz profile ↗</a>}
      {active === "Code" && <a target="_blank" href={siteSettings.githubUrl}>GitHub profile ↗</a>}
      {(active === null || active === "AniList") && username && <a target="_blank" href={siteSettings.anilistUrl}>AniList profile ↗</a>}
    </div>
  </section>;
}

