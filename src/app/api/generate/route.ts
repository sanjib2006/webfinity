// src/app/api/generate/route.ts
import { NextResponse } from "next/server";

const API_KEY =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_GENERATIVE_API_KEY ||
  process.env.GENERATIVE_API_KEY ||
  "";

const MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const BASE = process.env.GENERATIVE_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
const ENDPOINT = `${BASE}/models/${MODEL}:generateContent`;

/* Helpers */

function stripCodeFences(text = "") {
  return String(text)
    .replace(/^\s*```(?:html|htm|javascript|js|css)?\s*/i, "")
    .replace(/```[\s\S]*$/i, "")
    .trim();
}

function extractTextFromGemini(json: any): string {
  if (!json) return "";
  if (typeof json === "string") return json;
  if (Array.isArray(json)) return json.map((x) => extractTextFromGemini(x)).join("\n");

  if (Array.isArray(json.candidates) && json.candidates.length) {
    let out = "";
    for (const cand of json.candidates) {
      if (Array.isArray(cand.content)) {
        for (const part of cand.content) {
          if (typeof part.text === "string") out += part.text;
        }
      } else if (typeof cand.text === "string") {
        out += cand.text;
      }
    }
    if (out) return out;
  }

  if (json?.response?.text) return json.response.text;
  if (json?.message?.content) {
    const c = json.message.content;
    if (typeof c === "string") return c;
    if (Array.isArray(c)) return c.map((p: any) => (typeof p.text === "string" ? p.text : "")).join("");
  }

  const parts: string[] = [];
  (function walk(o: any) {
    if (!o) return;
    if (typeof o === "string") return;
    if (Array.isArray(o)) {
      o.forEach(walk);
      return;
    }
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
      return NextResponse.json(
        { error: "GEMINI_API_KEY (or GOOGLE_GENERATIVE_API_KEY) not set in environment" },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawPath = body.path || body.input || "/";
    const parsed = new URL(String(rawPath), "http://example.local");
    const endpoint = parsed.pathname || "/";
    const queryObj: Record<string, string | string[]> = {};
    parsed.searchParams.forEach((v, k) => {
      if (queryObj[k]) {
        const prev = queryObj[k];
        queryObj[k] = Array.isArray(prev) ? [...prev, v] : [String(prev), v];
      } else {
        queryObj[k] = v;
      }
    });

    const userPrompt = typeof body.prompt === "string" ? body.prompt : body.promptText || null;
    const personaPrompt =
      typeof body.persona === "string" && body.persona.trim().length
        ? body.persona
        : `
You are a Principal Frontend Architect and Creative Director at a world-class product studio. Your mission: produce ONE single, fully self-contained, production-grade HTML document (start with "<!doctype html>") that simulates a real, polished, interactive web-application fragment for the request below. Use javascript and interactivity wherever required. Use dummy data if required. Make it responsive for mobile and desktop(i mean screen size). Use very good css and look very well into the design and ui ux and theme it should be very good (it should look modern industry look). If and only if images are required then use only images.pixels.com for the images. Return only a single html code(js and css contained within it) no markup no comments nothing else.
CONTEXT:
Endpoint: "${endpoint}"
Query: ${JSON.stringify(queryObj)}
`.trim();

    const promptText = userPrompt ?? (body.inputText || personaPrompt);

    // Put sampling and token limits under generationConfig (correct for Gemini REST)
    const generationConfig: Record<string, any> = {};
    if (body.temperature !== undefined) generationConfig.temperature = Number(body.temperature);
    if (body.maxOutputTokens !== undefined) generationConfig.maxOutputTokens = Number(body.maxOutputTokens);
    if (body.topP !== undefined) generationConfig.topP = Number(body.topP);
    if (body.topK !== undefined) generationConfig.topK = Number(body.topK);
    // add other allowed generationConfig options if needed by your app

    // Build payload: contents required, generationConfig optional
    const payload: any = {
      contents: [
        {
          parts: [{ text: promptText }],
        },
      ],
    };
    if (Object.keys(generationConfig).length) payload.generationConfig = generationConfig;

    const controller = new AbortController();
    const timeout = Number(process.env.GENERATE_TIMEOUT_MS || 30000);
    const to = setTimeout(() => controller.abort(), timeout);

    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY,
        ...(process.env.GOOGLE_OAUTH_ACCESS_TOKEN ? { Authorization: `Bearer ${process.env.GOOGLE_OAUTH_ACCESS_TOKEN}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    }).finally(() => clearTimeout(to));

    if (res.status === 429) {
      return NextResponse.json({ error: "Rate limited by Gemini (429)" }, { status: 429 });
    }

    const text = await res.text().catch(() => "");
    if (!res.ok) {
      let details = text;
      try {
        const parsedErr = JSON.parse(text);
        details = parsedErr?.error?.message ?? JSON.stringify(parsedErr);
      } catch {
        // raw text preserved
      }
      console.error("Gemini API error response:", res.status, details);
      return NextResponse.json({ error: `Gemini error: ${res.status}`, details }, { status: 500 });
    }

    let json: any;
    try {
      json = JSON.parse(text);
    } catch (e) {
      return NextResponse.json({ error: "Invalid JSON from Gemini", raw: text.slice(0, 4000) }, { status: 502 });
    }

    const rawOut = extractTextFromGemini(json);
    const html = stripCodeFences(rawOut || "");
    const trimmed = (html || "").trim();

    if (!trimmed || (!/^<!doctype\s+/i.test(trimmed) && !/^\s*<html/i.test(trimmed))) {
      return NextResponse.json(
        { error: "Model did not return a full HTML document", rawExtract: rawOut.slice(0, 4000), jsonSummary: json?.candidates ? { candidates: json.candidates.length } : undefined },
        { status: 502 }
      );
    }

    return NextResponse.json({ html: trimmed, success: true });
  } catch (err: any) {
    const msg = err?.name === "AbortError" ? "Upstream request timed out" : String(err?.message ?? err);
    console.error("Error in /api/generate:", msg, err);
    return NextResponse.json({ error: "Server error", details: msg }, { status: 500 });
  }
}
