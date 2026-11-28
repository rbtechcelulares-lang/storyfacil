import { NextResponse } from "next/server";
import { buildPrompt, fallbackCaption, splitCaption, type CaptionRequest, type CaptionResult } from "@/lib/caption";
import { SUPABASE_ENABLED } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";

export const maxDuration = 60;

const TIMEOUT = 28_000;

async function withTimeout(url: string, init: RequestInit) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, cache: "no-store" });
  } finally {
    clearTimeout(t);
  }
}

/** Google Gemini (camada gratuita do AI Studio) — enxerga a imagem da arte. */
async function gemini(prompt: string, image?: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const parts: unknown[] = [{ text: prompt }];
  const m = image?.match(/^data:(image\/\w+);base64,(.+)$/);
  if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  const res = await withTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.9, maxOutputTokens: 900 } }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  return text.trim() || null;
}

/** Groq (camada gratuita) — texto. */
async function groq(prompt: string): Promise<string | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const res = await withTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.9,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

/** Pollinations — gratuito e sem chave (funciona sem configurar nada). */
async function pollinations(prompt: string): Promise<string | null> {
  if (process.env.DISABLE_POLLINATIONS === "true") return null;
  const res = await withTimeout("https://text.pollinations.ai/openai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "openai", messages: [{ role: "user", content: prompt }], referrer: "easypost" }),
  });
  if (!res.ok) throw new Error(`pollinations ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(req: Request) {
  if (SUPABASE_ENABLED) {
    const supabase = await supabaseServer();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) return NextResponse.json({ error: "Faça login para gerar legendas." }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as CaptionRequest | null;
  if (!body || !body.product) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });

  const prompt = buildPrompt(body);
  const providers: [string, () => Promise<string | null>][] = [
    ["Gemini", () => gemini(prompt, body.image)],
    ["Groq", () => groq(prompt)],
    ["IA gratuita", () => pollinations(prompt)],
  ];

  for (const [name, run] of providers) {
    try {
      const text = await run();
      if (text && text.length > 40) {
        const { caption, hashtags } = splitCaption(text);
        const fb = fallbackCaption(body);
        const result: CaptionResult = { caption, hashtags: hashtags.length >= 5 ? hashtags : fb.hashtags, provider: name };
        return NextResponse.json(result);
      }
    } catch (e) {
      console.warn(`[caption] ${name} falhou:`, (e as Error).message);
    }
  }
  return NextResponse.json(fallbackCaption(body));
}
