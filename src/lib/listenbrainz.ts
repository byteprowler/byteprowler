import { setTimeout as delay } from "node:timers/promises";
import type { ListeningTrack, MusicActivity, MusicSettings } from "./music";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function record(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

function string(value: unknown): string | undefined {
    return typeof value === "string" ? value.trim() || undefined : undefined;
}

function trackUrl(value: unknown) {
    const url = URL.parse(string(value) ?? "");
    if (!url || url.protocol !== "https:" || url.username || url.password || url.pathname === "/") return undefined;
    return url.href;
}

function coverArtUrl(mapping: Record<string, unknown>): string | undefined {
    const caaId = mapping.caa_id;
    const releaseMbid = string(mapping.caa_release_mbid);
    if (typeof caaId !== "number" || !Number.isSafeInteger(caaId) || caaId <= 0) return undefined;
    if (!releaseMbid || !UUID_RE.test(releaseMbid)) return undefined;
    return `https://coverartarchive.org/release/${releaseMbid}/${caaId}-250.jpg`;
}

function normalizeTitle(title: string): string {
    return title
        .toLowerCase()
        .replace(/\s*[\(\[](?:feat|ft|featuring)\.?\s+[^\)\]]+[\)\]]/gi, "")
        .replace(/\s+(?:feat|ft|featuring)\.?\s+.+$/gi, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function primaryArtist(artist: string): string {
    return artist
        .toLowerCase()
        .split(/\s*(?:,|&|\bx\b|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b)\s*/i)[0]
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function metadataScore(track: ListeningTrack): number {
    return (track.image ? 2 : 0) + (track.album ? 1 : 0) + (track.trackUrl ? 1 : 0);
}

export function normalizeListens(value: unknown, playing = false): ListeningTrack[] {
    const payload = record(record(value).payload);
    if (!Array.isArray(payload.listens)) throw new Error("Invalid ListenBrainz response");
    if (playing && payload.playing_now === false) return [];

    const tracks: ListeningTrack[] = [];
    const seenIndex = new Map<string, number>();

    payload.listens.forEach((entry, index) => {
        const listen = record(entry);
        const metadata = record(listen.track_metadata);
        const info = record(metadata.additional_info);
        const title = string(metadata.track_name);
        const artist = string(metadata.artist_name);
        if (!title || !artist) return;

        const seconds = listen.listened_at;
        const playedAt = !playing && typeof seconds === "number" && Number.isSafeInteger(seconds)
            && seconds > 0 && seconds <= 253402300799 ? new Date(seconds * 1000).toISOString() : undefined;

        const mapping = record(metadata.mbid_mapping);
        const mbid = string(info.recording_mbid) ?? string(mapping.recording_mbid);
        const msid = string(listen.recording_msid);
        const album = string(metadata.release_name) ?? string(mapping.release_name);
        const image = coverArtUrl(mapping);

        const nextTrack: ListeningTrack = {
            id: `${playing ? "playing" : playedAt ?? "recent"}:${index}`,
            title,
            artist,
            playedAt,
            album,
            image,
            trackUrl: trackUrl(info.origin_url),
            isPlaying: playing,
        };

        const dedupKeys = playedAt
            ? [
                mbid && `mbid:${mbid}:${playedAt}`,
                msid && `msid:${msid}:${playedAt}`,
                `norm:${normalizeTitle(title)}::${primaryArtist(artist)}::${playedAt}`,
            ].filter((key): key is string => Boolean(key))
            : [];

        const existingIdx = dedupKeys.map(key => seenIndex.get(key)).find(idx => idx !== undefined);

        if (existingIdx !== undefined) {
            const existing = tracks[existingIdx];
            const [winner, fallback] = metadataScore(nextTrack) > metadataScore(existing)
                ? [nextTrack, existing]
                : [existing, nextTrack];

            tracks[existingIdx] = {
                ...winner,
                id: existing.id,
                album: winner.album ?? fallback.album,
                image: winner.image ?? fallback.image,
                trackUrl: winner.trackUrl ?? fallback.trackUrl,
            };
            for (const key of dedupKeys) seenIndex.set(key, existingIdx);
            return;
        }

        const newIdx = tracks.length;
        tracks.push(nextTrack);
        for (const key of dedupKeys) seenIndex.set(key, newIdx);
    });

    return tracks;
}

// One upstream batch per process. Each subscriber can leave independently.
export function createMusicService(settings: MusicSettings, request: typeof fetch = fetch) {
    let cached: { data: MusicActivity; expires: number } | undefined;
    let pending: { promise: Promise<MusicActivity>; controller: AbortController; subscribers: number } | undefined;
    let nextRequestAt = 0;
    let cooldownUntil = 0;

    async function read(path: string, signal: AbortSignal) {
        const wait = Math.max(0, nextRequestAt - Date.now());
        if (wait) await delay(wait, undefined, { signal });
        if (Date.now() < cooldownUntil) throw new Error("ListenBrainz cooling down");
        signal.throwIfAborted();
        nextRequestAt = Date.now() + 1050;
        const response = await request(`https://api.listenbrainz.org/1/user/${encodeURIComponent(settings.username)}/${path}`, {
            headers: { "User-Agent": "ByteProwler/3 (https://byteprowler.vercel.app/#contact)" },
            signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
            redirect: "error",
        });
        const reset = Number(response.headers.get("X-RateLimit-Reset-In") ?? response.headers.get("Retry-After"));
        if (response.status === 429 || response.headers.get("X-RateLimit-Remaining") === "0") {
            cooldownUntil = Date.now() + (reset > 0 && Number.isFinite(reset) ? reset : 60) * 1000;
        }
        if (!response.ok) throw new Error(`ListenBrainz returned ${response.status}`);
        return response.json();
    }

    async function load(signal: AbortSignal): Promise<MusicActivity> {
        const limit = Math.min(5, Math.max(1, settings.recentLimit));
        const recent = normalizeListens(await read(`listens?count=${limit * 3}`, signal)).slice(0, limit);
        let nowPlaying: ListeningTrack[] = [];
        let playingAvailable = true;
        if (settings.showNowPlaying) {
            try {
                nowPlaying = normalizeListens(await read("playing-now", signal), true).slice(0, 1);
            } catch {
                playingAvailable = false;
                signal.throwIfAborted();
            }
        }
        const data: MusicActivity = {
            configured: true,
            provider: "listenbrainz",
            profileUrl: settings.profileUrl,
            tracks: [...nowPlaying, ...recent],
        };
        cached = { data, expires: Date.now() + (playingAvailable ? 60_000 : 30_000) };
        return data;
    }

    return async function getActivity(signal: AbortSignal, forceRefresh = false): Promise<MusicActivity> {
        signal.throwIfAborted();
        if (!settings.enabled || settings.provider !== "listenbrainz" || !settings.username.trim()) {
            return {
                configured: false,
                provider: settings.provider,
                profileUrl: settings.profileUrl,
                tracks: [],
            };
        }
        if (forceRefresh) cached = undefined;
        if (cached && Date.now() < cached.expires) return cached.data;
        if (!pending || pending.controller.signal.aborted) {
            const controller = new AbortController();
            const promise = load(controller.signal).finally(() => {
                if (pending?.controller === controller) pending = undefined;
            });
            pending = { promise, controller, subscribers: 0 };
        }
        const batch = pending;
        batch.subscribers++;
        let abort: () => void;
        const cancelled = new Promise<never>((_, reject) => {
            abort = () => reject(signal.reason);
            signal.addEventListener("abort", abort, { once: true });
        });
        try {
            return await Promise.race([batch.promise, cancelled]);
        } finally {
            signal.removeEventListener("abort", abort!);
            if (--batch.subscribers === 0 && pending === batch) batch.controller.abort();
        }
    };
}