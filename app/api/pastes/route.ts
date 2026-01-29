import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { validateCreate } from "@/lib/validate";
import { getNowMs } from "@/lib/time";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: any;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const error = validateCreate(body);
  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const id = nanoid(10);
  const key = `paste:${id}`;

  const nowMs = getNowMs(req.headers.get("x-test-now-ms"));
  const expiresAt =
    body.ttl_seconds ? nowMs + body.ttl_seconds * 1000 : null;

  await redis.hset(key, {
    content: body.content,
    expires_at_ms: expiresAt,
    remaining_views:
      body.max_views !== undefined ? body.max_views : null,
  });

  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

  return NextResponse.json({
    id,
    url: `${baseUrl}/p/${id}`,
  });
}
