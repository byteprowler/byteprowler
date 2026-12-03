import type { NextApiRequest, NextApiResponse } from "next";

// Keep the old contract inert for clients that still request it.
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ configured: false, tracks: [], message: "METHOD_NOT_ALLOWED" });
  }
  return res.status(200).json({ configured: false, tracks: [], message: "LASTFM_CONFIG_MISSING" });
}
