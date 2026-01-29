import { getPasteReadonly } from "../../../lib/pasteService";
import { notFound } from "next/navigation";

export default async function PastePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // ✅ unwrap params
  const { id } = await params;

  const paste = await getPasteReadonly(id);

  if (!paste) {
    notFound();
  }

  return (
    <main style={{ padding: "1rem" }}>
      <pre style={{ whiteSpace: "pre-wrap" }}>
        {paste.content}
      </pre>
    </main>
  );
}
