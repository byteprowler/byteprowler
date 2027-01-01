import { afterEach, describe, expect, it, vi } from "vitest";
import { createMusicService, normalizeListens } from "@/lib/listenbrainz";
import { listeningNote } from "@/lib/music";
import type { MusicSettings } from "@/lib/music";

const settings: MusicSettings = {
  provider: "listenbrainz", enabled: true, username: "example",
  profileUrl: "https://listenbrainz.org/user/example/", recentLimit: 5, showNowPlaying: true,
};

function listen(time = 1700000000, recording = "recording", title = "Example") {
  return {
    listened_at: time,
    recording_msid: recording,
    track_metadata: { track_name: title, artist_name: "Artist & Guest" },
  };
}

function payload(listens: unknown[], playing_now?: boolean) {
  return Response.json({ payload: { listens, playing_now } });
}

afterEach(() => vi.useRealTimers());

describe("public listening activity", () => {
  it("only collapses records with a shared identity and identical timestamp", () => {
    const tracks = normalizeListens({ payload: { listens: [
      listen(), listen(1700000000, "recording", "Alternate metadata"),
      listen(1699999999), listen(1700000000, "another"), {},
    ] } });
    expect(tracks).toHaveLength(3);
    expect(tracks[0]).toMatchObject({ title: "Example", artist: "Artist & Guest", isPlaying: false });
    expect(tracks[0].trackUrl).toBeUndefined();
    expect(tracks[0].album).toBeUndefined();
    expect(tracks[1].playedAt).not.toBe(tracks[0].playedAt);
  });

  it("preserves supplied HTTPS track links and refuses unsupported schemes", () => {
    const entry = listen();
    const withLink = (origin_url: string) => ({
      ...entry, track_metadata: { ...entry.track_metadata, additional_info: { origin_url } },
    });
    const tracks = normalizeListens({ payload: { listens: [
      withLink("https://music.example/track/1"),
      { ...withLink("javascript:alert(1)"), listened_at: 1700000001 },
    ] } });
    expect(tracks.map(track => track.trackUrl)).toEqual(["https://music.example/track/1", undefined]);
  });

  it("coalesces requests, spaces upstream calls, and caches confirmed now playing plus five recent rows", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(payload(Array.from({ length: 8 }, (_, i) => listen(1700000000 - i))))
      .mockResolvedValueOnce(payload([listen()], true));
    const get = createMusicService(settings, request);
    const signal = new AbortController().signal;
    const [first, second] = await Promise.all([get(signal), get(signal)]);
    expect(first).toBe(second);
    expect(first.tracks).toHaveLength(6);
    expect(listeningNote(first.tracks[0])).toBe("Artist & Guest · Now playing");
    expect(first.tracks[0].playedAt).toBeUndefined();
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      "https://api.listenbrainz.org/1/user/example/listens?count=15",
      "https://api.listenbrainz.org/1/user/example/playing-now",
    ]);
    expect(await get(signal)).toBe(first);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("preserves empty history and ignores a negative playing status", () => {
    expect(normalizeListens({ payload: { listens: [] } })).toEqual([]);
    expect(normalizeListens({ payload: { playing_now: false, listens: [listen()] } }, true)).toEqual([]);
    expect(() => normalizeListens({ payload: { listens: null } })).toThrow("Invalid ListenBrainz");
  });

  it("does not make requests for disabled or legacy configurations", async () => {
    const request = vi.fn<typeof fetch>();
    for (const config of [{ ...settings, provider: "lastfm" as const }, { ...settings, enabled: false }, { ...settings, username: "" }]) {
      await expect(createMusicService(config, request)(new AbortController().signal)).resolves.toEqual({
        configured: false, provider: config.provider, profileUrl: config.profileUrl, tracks: [],
      });
    }
    expect(request).not.toHaveBeenCalled();
  });

  it("backs off according to the rate-limit reset header", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, {
      status: 429, headers: { "X-RateLimit-Reset-In": "15" },
    }));
    const get = createMusicService(settings, request);
    const signal = new AbortController().signal;
    await expect(get(signal)).rejects.toThrow("429");
    vi.setSystemTime(Date.now() + 2000);
    await expect(get(signal)).rejects.toThrow("cooling down");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("keeps recent history when currently playing is unavailable", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(payload([listen()]))
      .mockRejectedValueOnce(new Error("offline"));
    const data = await createMusicService(settings, request)(new AbortController().signal);
    expect(data.tracks).toHaveLength(1);
    expect(data.tracks[0].isPlaying).toBe(false);
  });

  it("cancels the shared upstream request when the last subscriber leaves", async () => {
    const request = vi.fn<typeof fetch>().mockImplementation((_, options) => new Promise((_, reject) => {
      options?.signal?.addEventListener("abort", () => reject(options.signal?.reason), { once: true });
    }));
    const get = createMusicService(settings, request);
    const first = new AbortController();
    const second = new AbortController();
    const firstWork = get(first.signal);
    const secondWork = get(second.signal);
    first.abort();
    await expect(firstWork).rejects.toMatchObject({ name: "AbortError" });
    expect(request.mock.calls[0][1]?.signal?.aborted).toBe(false);
    second.abort();
    await expect(secondWork).rejects.toMatchObject({ name: "AbortError" });
    expect(request.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});
