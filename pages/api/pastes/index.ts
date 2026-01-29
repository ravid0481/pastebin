import type { NextApiRequest, NextApiResponse } from "next";
import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { validateCreate } from "@/lib/validate";
import { getNowMs } from "@/lib/time";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const error = validateCreate(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const id = nanoid(10);
  const key = `paste:${id}`;

  const nowMs = getNowMs(req.headers["x-test-now-ms"] as string | undefined);
  const expiresAt = req.body.ttl_seconds
    ? nowMs + req.body.ttl_seconds * 1000
    : null;

 await redis.hset(key, {
  content: req.body.content,
  expires_at_ms: expiresAt ? expiresAt.toString() : "",
  remaining_views:
    req.body.max_views !== undefined
      ? req.body.max_views.toString()
      : "",
});

  const baseUrl =
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "";

  res.status(200).json({
    id,
    url: `${baseUrl}/p/${id}`,
  });
}
