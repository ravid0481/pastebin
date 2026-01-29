import { fetchPaste } from "@/lib/pasteService";
import { getNowMs } from "@/lib/time";

export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  const { id } = context.params;

  const nowMs = getNowMs(req.headers.get("x-test-now-ms"));
  const paste = await fetchPaste(id, nowMs);

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({
    content: paste.content,
    remaining_views: paste.remaining_views,
    expires_at:
      paste.expires_at_ms !== null
        ? new Date(paste.expires_at_ms).toISOString()
        : null,
  });
}
