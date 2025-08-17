// src/app/api/generate/route.ts
import { NextResponse } from "next/server";

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

/* Helpers */
function stripCodeFences(text = "") {
  return String(text).replace(/^```(?:html|htm|javascript|js|css)?\s*/i, "").replace(/```$/i, "").trim();
}

function extractTextFromGemini(json: any): string {
  if (!json) return "";
  if (Array.isArray(json.candidates) && json.candidates.length) {
    let out = "";
    for (const cand of json.candidates) {
      if (Array.isArray(cand.content)) {
        for (const part of cand.content) {
          if (typeof part.text === "string") out += part.text;
        }
      } else if (typeof cand.text === "string") out += cand.text;
    }
    if (out) return out;
  }
  if (json?.response?.text) return json.response.text;
  // fallback: walk and collect text fields
  const parts: string[] = [];
  (function walk(o: any) {
    if (!o) return;
    if (typeof o === "string") return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (typeof o === "object") {
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (k === "text" && typeof v === "string") parts.push(v);
        else walk(v);
      }
    }
  })(json);
  return parts.join("\n");
}

/* POST handler */
export async function POST(req: Request) {
  try {
    if (!API_KEY) {
      return NextResponse.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });
    }

    const body = await req.json();
    const rawPath = body.path || body.input || "/";
    const parsed = new URL(rawPath, "http://example.local");
    const endpoint = parsed.pathname || "/";
    const queryObj: Record<string, string | string[]> = {};
    for (const [k, v] of parsed.searchParams.entries()) {
      if (queryObj[k]) {
        const prev = queryObj[k];
        queryObj[k] = Array.isArray(prev) ? [...prev, v] : [String(prev), v];
      } else {
        queryObj[k] = v;
      }
    }

    // Strong, creative persona + rules prompt (keeps output constrained to a single HTML doc)
    const personaPrompt = `
  You are a Principal Frontend Architect and Creative Director at a world-class product studio. Your mission: produce ONE single, fully self-contained, production-grade HTML document (start with "<!doctype html>") that simulates a real, polished, interactive web-application fragment for the request below.
CONTEXT:
Endpoint: "${endpoint}"
Query: ${JSON.stringify(queryObj)}
OUTPUT FORMAT (strict):
The very first thing in the document must be an HTML comment (<!-- ... -->) listing 10–20 distinct, relevant, and valuable FEATURES/COMPONENTS that will be implemented on the page. Each list item should be 6–18 words and directly tied to the endpoint context.
Immediately after the comment, output ONLY the final HTML5 document (start with "<!doctype html>", include "<html>", "<head>", "<body>", then end with "</html>"). No extra text, no markdown fences, no explanation outside the HTML comment and the HTML document.
Do NOT include any server calls, external assets, fonts, or CDNs. All CSS and JS must be inline.
BEHAVIORAL RULES (must follow):
First, infer the user's intent from path segments and query params. Act as product manager → UX designer → frontend engineer.
If the endpoint contains "exam_result":
• Use query.student_id if present. If absent, fabricate a plausible deterministic student_id and student details (derive randomness from endpoint+query so output is reproducible).
• Produce a full results app: header with inline SVG logo, student card, sortable results table (4–6 subjects), summary (total, percentage), computed grade using this SCALE: >90 A+, 80–89 A, 70–79 B, 60–69 C, 50–59 D, <50 F.
• Table sorting must work by clicking headers; grade calculation must run client-side; "Download/Print" must call window.print().
If the endpoint contains "dashboard":
• Infer type (analytics, seller, student, fitness, SaaS) from path/query or invent a plausible one.
• Include: sidebar nav (keyboard accessible), header with search and avatar, 3–6 stat cards, at least one interactive SVG chart (line or bar) with hover tooltips, filterable/sortable table, notifications area, and quick-actions.
For any other endpoint (e.g., /users/123/messages, /orders?status=shipped, /profile):
• Invent a specific product persona (brand name, single-line tagline) and implement a multi-component page (hero, cards, lists, forms, modals, filters) relevant to the endpoint.
Randomness/Variation:
• Introduce subtle randomness so pages feel unique: brand name, accent color from a tasteful palette, sample numeric values and dates.
• Random choices must be deterministic when student_id or distinct path/query is present (derive via a simple deterministic hash of the student_id or path string).
Accessibility & UX:
• Semantic HTML5 (header, nav, main, section, footer, table).
• Keyboard navigable components (tabindex, ARIA roles where needed).
• Visible focus states and sufficient color contrast (WCAG AA).
• Provide aria-live notifications for dynamic actions (e.g., "Sorted by marks").
Design & Code Standards:
• Mobile-first responsive layout; breakpoint at 768px.
• Use CSS variables for theme: --bg, --surface, --muted, --accent, --accent-2, --text, --radius, --gap.
• Use modern layout (Grid/Flex). Keep CSS organized and concise.
• Use vanilla JS only. Avoid eval() and new Function(). Use event delegation, small helper functions, and localStorage for small UI state (e.g., theme, sidebar collapsed).
• Inline SVG only for logos/icons. No external images.
Performance & Safety:
• Keep output reasonably sized—avoid massive inline data. Use compressed JS patterns but keep readability.
• Sanitize any generated content (if constructing HTML from strings, ensure safe text insertion).
Interactivity Requirements (every feature must be functional):
• Sorting: client-side ascending/descending for table columns.
• Filtering/Search: client-side text/filter UI that updates lists/tables.
• Modals: open/close, keyboard Esc to close, focus trap.
• Charts: interactive SVG chart with hover tooltips and ability to toggle time ranges (e.g., 7d/30d/90d).
• Forms: client-side validation and friendly error messages.
• Persistence: store small preferences (theme, collapsed sidebar) in localStorage.
• Print/export: implement window.print() for "Download/Print".
Implementation constraints:
• All JS must be inline inside a single <script> tag at the end of <body> (except small inline on* attributes may be used only sparingly).
• Use data- attributes for wiring behavior (e.g., data-sort="marks").
• Use accessible names/labels for inputs and buttons.
• If needing to compute pseudo-random choices deterministically, use a small seeded hash function written inline (no external libs).
ERROR HANDLING:
If the model cannot produce rich content for this endpoint, it must still return a valid, plausible demo page (not a single-line error). Do not output "student_id missing" as the whole page—fabricate plausible demo data instead.
SIZE GUIDANCE:
Aim to keep HTML under approximately 120KB (compressed); prefer concise code and reuse CSS classes.
Prefer clarity over obfuscation—maintainable JS and CSS.
FINAL STRICT OUTPUT:
First element: an HTML comment listing the 10–20 features (one-per-line).
Then the complete HTML document implementing all features interactively.
Output NOTHING else.
Now analyze the context above and generate the single, complete HTML document accordingly.
    `;

    const payload = {
      contents: [
        {
          parts: [
            {
              text: personaPrompt,
            },
          ],
        },
      ],
    };

    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": API_KEY,
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 429) {
      return NextResponse.json({ error: "Rate limited by Gemini (429)" }, { status: 429 });
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error("Gemini API error response:", res.status, txt);
      try {
        const parsedErr = JSON.parse(txt);
        const msg = parsedErr?.error?.message ?? txt;
        return NextResponse.json({ error: `Gemini error: ${res.status}`, details: msg }, { status: 500 });
      } catch {
        return NextResponse.json({ error: `Gemini error: ${res.status}`, details: txt }, { status: 500 });
      }
    }

    const json = await res.json();
    const raw = extractTextFromGemini(json);
    const html = stripCodeFences(raw);
    const trimmed = (html || "").trim();

    if (!trimmed || (!/^<!doctype\s+/i.test(trimmed) && !/^<html/i.test(trimmed))) {
      return NextResponse.json({ error: "Model did not return a full HTML document", raw: raw.slice(0, 4000) }, { status: 502 });
    }

    return NextResponse.json({ html, success: true });
  } catch (err: any) {
    console.error("Error in /api/generate:", err);
    return NextResponse.json({ error: "Server error", details: String(err?.message ?? err) }, { status: 500 });
  }
}
