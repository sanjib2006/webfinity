// src/app/[...slug]/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";

export default function SlugPage({ params }: { params?: { slug?: string[] } }) {
  const [html, setHtml] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const path = window.location.pathname + window.location.search;
    const cacheKey = `infiniweb_html:${path}`;

    async function fetchWithRetry(retries = 2) {
      // Try session cache first
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        setHtml(cached);
        setLoading(false);
        return;
      }

      let attempt = 0;
      let backoff = 800;
      while (attempt <= retries && !cancelled) {
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path }),
          });

          if (res.status === 429) {
            attempt++;
            await new Promise((r) => setTimeout(r, backoff));
            backoff *= 2;
            continue;
          }

          if (!res.ok) {
            const text = await res.text().catch(() => "");
            throw new Error(`API error ${res.status}: ${text}`);
          }

          const data = await res.json();
          if (data?.html) {
            if (!cancelled) {
              setHtml(data.html);
              try {
                sessionStorage.setItem(cacheKey, data.html);
              } catch {}
            }
            setLoading(false);
            return;
          } else {
            const err = data?.error || "No HTML returned";
            throw new Error(err);
          }
        } catch (err: any) {
          attempt++;
          if (attempt > retries) {
            if (!cancelled) {
              setError(String(err?.message ?? err));
              setHtml(`<div style="padding:24px;font-family:system-ui,Arial,sans-serif"><h2>Error generating page</h2><pre>${String(err?.message ?? err)}</pre></div>`);
              setLoading(false);
            }
            return;
          }
          // wait and retry
          await new Promise((r) => setTimeout(r, backoff));
          backoff *= 2;
        }
      }
    }

    fetchWithRetry();

    return () => {
      cancelled = true;
    };
  }, [params]);

  // Ensure iframe fills viewport
  const iframeStyle: React.CSSProperties = {
    width: "100vw",
    height: "100vh",
    border: "none",
    position: "fixed",
    top: 0,
    left: 0,
    margin: 0,
    padding: 0,
    zIndex: 9999,
    background: "white",
  };

  return (
    <>
      {loading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(180deg, rgba(255,255,255,0.9), rgba(245,246,252,0.6))",
            zIndex: 10000,
            pointerEvents: "none",
          }}
        >
          <div style={{ textAlign: "center", color: "#111", fontFamily: "system-ui, -apple-system, Roboto, 'Segoe UI', sans-serif" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, border: "4px solid #0ea5a4", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Loading…</div>
                <div style={{ fontSize: 13, color: "#555" }}>{error ? "Encountered an error — showing fallback." : "This may take a few seconds."}</div>
              </div>
            </div>
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Fullscreen iframe */}
      <iframe
        ref={iframeRef}
        title="generated-page"
        srcDoc={html}
        sandbox="allow-scripts allow-forms"
        style={iframeStyle}
      />

      {/* If you want a small close/hide button overlay (optional), you can add an element here.
          Left commented out intentionally. */}
    </>
  );
}
