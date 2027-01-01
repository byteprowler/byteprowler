import type { NextApiRequest, NextApiResponse } from "next";
import { createMusicService } from "../../../lib/listenbrainz";
import type { ListeningTrack, MusicActivity, MusicSettings } from "../../../lib/music";
import { fetchRecentLastFmTracks } from "../../../lib/lastfm";

import { siteSettings } from "@/lib/content/siteSettings";

const listenBrainzUsername = process.env.LISTENBRAINZ_USERNAME?.trim() || (siteSettings.music.enabled && siteSettings.music.provider === "listenbrainz" ? siteSettings.music.username.trim() : "");
const listenBrainzSettings: MusicSettings = {
  provider: "listenbrainz",
  enabled: Boolean(listenBrainzUsername),
  username: listenBrainzUsername,
  profileUrl: listenBrainzUsername
    ? `https://listenbrainz.org/user/${encodeURIComponent(listenBrainzUsername)}/`
    : "https://listenbrainz.org/",
  recentLimit: siteSettings.music.recentLimit,
  showNowPlaying: siteSettings.music.showNowPlaying,
};
const getListenBrainzActivity = createMusicService(listenBrainzSettings);

function getLastFmSettings(): MusicSettings {
  const username = process.env.LASTFM_USERNAME?.trim() ?? "";
  return {
    provider: "lastfm",
    enabled: Boolean(process.env.LASTFM_API_KEY && username),
    username,
    profileUrl: username
      ? `https://www.last.fm/user/${encodeURIComponent(username)}`
      : "https://www.last.fm/",
    recentLimit: 5,
    showNowPlaying: true,
  };
}

async function getLastFmActivity(settings: MusicSettings, cacheBust?: string): Promise<MusicActivity> {
  const apiKey = process.env.LASTFM_API_KEY;
  if (!settings.enabled || !apiKey) {
    return { configured: false, provider: "lastfm", profileUrl: settings.profileUrl, tracks: [] };
  }
  const tracks = await fetchRecentLastFmTracks({
    apiKey,
    username: settings.username,
    limit: settings.recentLimit,
    cacheBust,
  });
  return {
    configured: true,
    provider: "lastfm",
    profileUrl: settings.profileUrl,
    tracks: tracks.map((track): ListeningTrack => ({
      id: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      image: track.image,
      playedAt: track.playedAt,
      trackUrl: track.url,
      isPlaying: track.nowPlaying,
    })),
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<MusicActivity>) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      configured: false,
      provider: "listenbrainz",
      profileUrl: "https://listenbrainz.org/",
      tracks: [],
      message: "METHOD_NOT_ALLOWED",
    });
  }

  const refresh = typeof req.query.refresh === "string" ? req.query.refresh : undefined;
  const settings = listenBrainzSettings.enabled ? listenBrainzSettings : getLastFmSettings();

  if (!settings.enabled) {
    return res.status(200).json({
      configured: false,
      provider: settings.provider,
      profileUrl: settings.profileUrl,
      tracks: [],
      message: "MUSIC_CONFIG_MISSING",
    });
  }

  const controller = new AbortController();
  const cancel = () => controller.abort();
  res.once("close", cancel);
  try {
    const activity = settings.provider === "listenbrainz"
      ? await getListenBrainzActivity(controller.signal, Boolean(refresh))
      : await getLastFmActivity(settings, refresh);
    if (!controller.signal.aborted) res.status(200).json(activity);
  } catch {
    if (controller.signal.aborted) return;
    res.setHeader("Retry-After", "60");
    return res.status(503).json({
      configured: true,
      provider: settings.provider,
      profileUrl: settings.profileUrl,
      tracks: [],
      message: "MUSIC_SIGNAL_OFFLINE",
    });
  } finally {
    res.removeListener("close", cancel);
  }
}

export const config = { maxDuration: 10 };
