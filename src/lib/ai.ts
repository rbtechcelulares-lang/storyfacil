import "server-only";

/**
 * Provedores de IA gratuitos, na ordem:
 * 1. Google Gemini (GEMINI_API_KEY, camada grátis do AI Studio) — enxerga imagens
 * 2. Groq (GROQ_API_KEY, camada grátis) — texto
 * 3. Pollinations — gratuito e sem chave (funciona sem configurar nada)
 */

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

type Opts = { image?: string; json?: boolean; temperature?: number };

async function gemini(prompt: string, o: Opts): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const parts: unknown[] = [{ text: prompt }];
  const m = o.image?.match(/^data:(image\/\w+);base64,(.+)$/);
  if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  const res = await withTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: o.temperature ?? 0.9,
        maxOutputTokens: 1200,
        ...(o.json ? { responseMimeType: "application/json" } : {}),
      },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  return text.trim() || null;
}

async function groq(prompt: string, o: Opts): Promise<string | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const res = await withTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: o.temperature ?? 0.9,
      messages: [{ role: "user", content: prompt }],
      ...(o.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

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

/** Gera texto com o primeiro provedor que responder. */
export async function generate(prompt: string, o: Opts = {}, accept: (t: string) => boolean = (t) => t.length > 20) {
  const providers: [string, () => Promise<string | null>][] = [
    ["Gemini", () => gemini(prompt, o)],
    ["Groq", () => groq(prompt, o)],
    ["IA gratuita", () => pollinations(prompt)],
  ];
  for (const [name, run] of providers) {
    try {
      const text = await run();
      if (text && accept(text)) return { text, provider: name };
    } catch (e) {
      console.warn(`[ai] ${name} falhou:`, (e as Error).message);
    }
  }
  return null;
}

/** Extrai o primeiro objeto JSON de uma resposta (tolera ```json e texto em volta). */
export function parseJsonLoose<T = unknown>(text: string): T | null {
  const clean = text.replace(/```(?:json)?/gi, "");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(clean.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
