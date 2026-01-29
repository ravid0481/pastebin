import type { NextApiRequest, NextApiResponse } from "next";
import { fetchPaste } from "@/lib/pasteService";
import { getNowMs } from "@/lib/time";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(404).json({ error: "Not found" });
  }

  const nowMs = getNowMs(
    req.headers["x-test-now-ms"] as string | undefined
  );

  const paste = await fetchPaste(id, nowMs);

  if (!paste) {
    return res.status(404).json({ error: "Not found" });
  }

  return res.status(200).json({
    content: paste.content,
    remaining_views: paste.remaining_views,
    expires_at: paste.expires_at_ms
      ? new Date(paste.expires_at_ms).toISOString()
      : null,
  });
}
