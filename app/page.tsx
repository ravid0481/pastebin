"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createPaste() {
    setError(null);
    setUrl(null);

    if (!content.trim()) {
      setError("Content is required");
      return;
    }

    const body: any = { content };

    if (ttl) body.ttl_seconds = Number(ttl);
    if (maxViews) body.max_views = Number(maxViews);

    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Failed to create paste");
      return;
    }

    const fullUrl = data.url.startsWith("http")
      ? data.url
      : `${window.location.origin}${data.url}`;

    setUrl(fullUrl);
  }

  return (
    <main style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Pastebin Lite</h1>

      <textarea
        rows={10}
        style={{ width: "100%", marginBottom: "1rem" }}
        placeholder="Enter your paste here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div style={{ marginBottom: "0.5rem" }}>
        <label>
          TTL (seconds, optional):{" "}
          <input
            type="number"
            min="1"
            value={ttl}
            onChange={(e) => setTtl(e.target.value)}
          />
        </label>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>
          Max views (optional):{" "}
          <input
            type="number"
            min="1"
            value={maxViews}
            onChange={(e) => setMaxViews(e.target.value)}
          />
        </label>
      </div>

      <button onClick={createPaste}>Create Paste</button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {url && (
        <p>
          URL:{" "}
          <button
            onClick={() => (window.location.href = url)}
            style={{
              background: "none",
              border: "none",
              color: "blue",
              textDecoration: "underline",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {url}
          </button>
        </p>
      )}
    </main>
  );
}
