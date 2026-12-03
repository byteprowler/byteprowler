import type { NextApiRequest, NextApiResponse } from "next";
import { siteSettings } from "@/lib/content/siteSettings";
import { createMusicService } from "@/lib/listenbrainz";
import type { MusicActivity } from "@/lib/music";

const getActivity = createMusicService(siteSettings.music);

export default async function handler(req: NextApiRequest, res: NextApiResponse<MusicActivity | { message: string }>) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "METHOD_NOT_ALLOWED" });
  }

  const controller = new AbortController();
  const cancel = () => controller.abort();
  res.once("close", cancel);
  try {
    const activity = await getActivity(controller.signal);
    if (!controller.signal.aborted) res.status(200).json(activity);
  } catch {
    if (!controller.signal.aborted) {
      res.setHeader("Retry-After", "60");
      res.status(503).json({ message: "MUSIC_ACTIVITY_UNAVAILABLE" });
    }
  } finally {
    res.removeListener("close", cancel);
  }
}
