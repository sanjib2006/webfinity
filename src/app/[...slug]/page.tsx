// src/app/[...slug]/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";

export default function SlugPage({ params }: { params?: { slug?: string[] } }) {
  const [html, setHtml] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    let active = true;
    const path = (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
    const cacheKey = `infiniweb_html:${path}`;
    let controller: AbortController | null = null;

    async function fetchWithRetry(retries = 2) {
      setLoading(true);
      setError(null);

      // try session cache first
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setHtml(cached);
          setLoading(false);
          return;
        }
      } catch {}

      let attempt = 0;
      let backoff = 800;
      while (attempt <= retries && active) {
        attempt++;
        setAttemptCount(attempt);
        controller = new AbortController();
        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path }),
            signal: controller.signal,
          });

          if (res.status === 429) {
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
            if (!active) return;
            setHtml(data.html);
            try {
              sessionStorage.setItem(cacheKey, data.html);
            } catch {}
            setLoading(false);
            return;
          } else {
            throw new Error(data?.error || "No HTML returned");
          }
        } catch (err: any) {
          if (!active) return;
          if (err?.name === "AbortError") {
            setError("Request aborted.");
            setLoading(false);
            return;
          }
          if (attempt > retries) {
            setError(String(err?.message ?? err));
            setHtml(
              `<div style="padding:24px;font-family:system-ui,Arial,sans-serif"><h2>Error generating page</h2><pre>${String(
                err?.message ?? err
              )}</pre><p style="opacity:.8">You may retry or clear the local cache.</p></div>`
            );
            setLoading(false);
            return;
          }
          await new Promise((r) => setTimeout(r, backoff));
          backoff *= 2;
          continue;
        }
      }
    }

    fetchWithRetry().catch((e) => {
      if (active) {
        setError(String(e?.message ?? e));
        setLoading(false);
      }
    });

    return () => {
      active = false;
      if (controller) controller.abort();
    };
  }, [params]);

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

  function clearCacheAndReload() {
    try {
      const path = window.location.pathname + window.location.search;
      const cacheKey = `infiniweb_html:${path}`;
      sessionStorage.removeItem(cacheKey);
    } catch {}
    window.location.reload();
  }

  return (
    <>
      {loading && (
        <div
          role="status"
          aria-live="polite"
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
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  border: "4px solid #0ea5a4",
                  borderTopColor: "transparent",
                  animation: "spin 1s linear infinite",
                }}
              />
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Loading…</div>
                <div style={{ fontSize: 13, color: "#555" }}>
                  {error ? "Encountered an error — showing fallback." : "This may take a few seconds."}
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "#666" }}>
                  {attemptCount > 0 ? `Attempt ${attemptCount}` : null}
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={clearCacheAndReload}
                    style={{
                      padding: "6px 10px",
                      fontSize: 13,
                      borderRadius: 8,
                      border: "1px solid rgba(0,0,0,0.08)",
                      background: "white",
                      cursor: "pointer",
                    }}
                  >
                    Clear cache & retry
                  </button>
                </div>
              </div>
            </div>
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      <iframe
        ref={iframeRef}
        title="generated-page"
        srcDoc={html}
        sandbox="allow-scripts allow-forms"
        style={iframeStyle}
      />
    </>
  );
}
