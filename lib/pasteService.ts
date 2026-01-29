import { redis } from "./redis";

export type Paste = {
  content: string;
  expires_at_ms: number | null;
  remaining_views: number | null;
};


export async function fetchPaste(
  id: string,
  nowMs: number
): Promise<Paste | null> {
  const key = `paste:${id}`;

  const data = await redis.hgetall<Record<string, string>>(key);
  if (!data || !data.content) return null;

 
  if (data.expires_at_ms) {
    const exp = Number(data.expires_at_ms);
    if (!isNaN(exp) && exp <= nowMs) {
      return null;
    }
  }


  let remainingViews: number | null = null;

  if (data.remaining_views) {
    const rv = Number(data.remaining_views);
    if (!isNaN(rv)) {
      if (rv <= 0) return null;
      remainingViews = rv - 1;
      await redis.hincrby(key, "remaining_views", -1);
    }
  }

  return {
    content: data.content,
    expires_at_ms: data.expires_at_ms
      ? Number(data.expires_at_ms)
      : null,
    remaining_views: remainingViews,
  };
}


export async function getPasteReadonly(id: string) {
  const key = `paste:${id}`;
  const data = await redis.hgetall<Record<string, string>>(key);

  if (!data || !data.content) return null;

  if (data.expires_at_ms) {
    const exp = Number(data.expires_at_ms);
    if (!isNaN(exp) && exp <= Date.now()) {
      return null;
    }
  }

  if (data.remaining_views) {
    const rv = Number(data.remaining_views);
    if (!isNaN(rv) && rv <= 0) {
      return null;
    }
  }

  return {
    content: data.content,
  };
}
