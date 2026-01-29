import { redis } from "./redis";

export type Paste = {
  content: string;
  expires_at_ms: number | null;
  remaining_views: number | null;
};

/**
 * Destructive fetch (used by API)
 * - Decrements remaining_views
 */
export async function fetchPaste(
  id: string,
  nowMs: number
): Promise<Paste | null> {
  const key = `paste:${id}`;

  const result = await redis.eval(
    `
    local data = redis.call("HGETALL", KEYS[1])
    if (#data == 0) then return 0 end

    local map = {}
    for i = 1, #data, 2 do
      map[data[i]] = data[i+1]
    end

    local now = tonumber(ARGV[1])

    if map["expires_at_ms"] ~= false and tonumber(map["expires_at_ms"]) <= now then
      return 0
    end

    if map["remaining_views"] ~= false then
      local rv = tonumber(map["remaining_views"])
      if rv <= 0 then return 0 end
      redis.call("HINCRBY", KEYS[1], "remaining_views", -1)
    end

    return 1
  `,
    [key],
    [nowMs.toString()]
  );

  if (result !== 1) return null;

  const data = await redis.hgetall<Record<string, string>>(key);
  if (!data || !data.content) return null;

  return {
    content: data.content,
    expires_at_ms: data.expires_at_ms
      ? Number(data.expires_at_ms)
      : null,
    remaining_views: data.remaining_views
      ? Number(data.remaining_views)
      : null,
  };
}

/**
 * Read-only fetch (used by HTML page)
 * - DOES NOT decrement views
 */
export async function getPasteReadonly(id: string) {
  const key = `paste:${id}`;
  const data = await redis.hgetall<Record<string, string>>(key);

  if (!data || !data.content) return null;

  // TTL check
  if (
    data.expires_at_ms &&
    Number(data.expires_at_ms) <= Date.now()
  ) {
    return null;
  }

  // View limit check (do NOT decrement)
  if (
    data.remaining_views &&
    Number(data.remaining_views) <= 0
  ) {
    return null;
  }

  return {
    content: data.content,
  };
}
