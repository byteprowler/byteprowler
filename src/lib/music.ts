export interface ListeningTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  playedAt?: string;
  trackUrl?: string;
  isPlaying: boolean;
}

export interface MusicActivity {
  configured: boolean;
  tracks: ListeningTrack[];
}

export interface MusicSettings {
  provider: "listenbrainz" | "lastfm";
  enabled: boolean;
  username: string;
  profileUrl: string;
  recentLimit: number;
  showNowPlaying: boolean;
}

export async function fetchMusicActivity(signal: AbortSignal): Promise<MusicActivity> {
  const response = await fetch("/api/music/recent", { signal });
  if (!response.ok) throw new Error("Music activity unavailable");
  return response.json();
}

export function listeningNote(track: ListeningTrack, now = Date.now()): string {
  if (track.isPlaying) return `${track.artist} · Now playing`;
  if (!track.playedAt) return track.artist;
  const minutes = Math.floor(Math.max(0, now - Date.parse(track.playedAt)) / 60_000);
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const relative = minutes >= 1440 ? format.format(-Math.floor(minutes / 1440), "day")
    : minutes >= 60 ? format.format(-Math.floor(minutes / 60), "hour")
    : format.format(-minutes, "minute");
  return `${track.artist} · ${relative}`;
}
