import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { ART_SYSTEM, buildArtUserText } from "@/lib/art/prompt";
import { ART_ERROR_MARK, type ArtRequest } from "@/lib/art/shared";
import { consumeArtCredit, DAILY_LIMIT } from "@/lib/art/usage";
import { SUPABASE_ENABLED } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";

export const maxDuration = 300;

// Modelo padrão: Claude Opus 5.5. Dá para trocar com ART_MODEL (ex.: claude-sonnet-5-5).
const MODEL = process.env.ART_MODEL || "claude-opus-5-5";
const EFFORT = (process.env.ART_EFFORT || "medium") as "low" | "medium" | "high";

function imageBlock(dataUrl: string): Anthropic.Beta.BetaImageBlockParam | null {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/);
  if (!m) return null;
  return { type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } };
}

/** Gerador de Artes: o Claude desenha a arte inteira em SVG e o texto vem em streaming. */
export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "Gerador indisponível: configure a ANTHROPIC_API_KEY na Vercel." }, { status: 503 });
  }

  // quem está pedindo (para o limite diário)
  let email: string | null = null;
  if (SUPABASE_ENABLED) {
    const supabase = await supabaseServer();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) return NextResponse.json({ error: "Faça login para usar o gerador." }, { status: 401 });
    email = data.user.email ?? null;
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const body = (await req.json().catch(() => null)) as ArtRequest | null;
  if (!body || !body.prompt?.trim()) return NextResponse.json({ error: "Descreva a arte que você quer." }, { status: 400 });
  if (body.prompt.length > 2000) return NextResponse.json({ error: "Pedido muito longo (máx. 2.000 caracteres)." }, { status: 400 });
  if (body.currentSvg && body.currentSvg.length > 200_000) return NextResponse.json({ error: "Arte atual muito grande para ajustar." }, { status: 400 });

  const credit = await consumeArtCredit(email ?? `ip:${ip}`, email);
  if (!credit) {
    return NextResponse.json({ error: `Você usou as ${DAILY_LIMIT} artes de hoje. Amanhã tem mais!` }, { status: 429 });
  }

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const p of (body.photos ?? []).slice(0, 6)) {
    const block = imageBlock(p);
    if (block) content.push(block);
  }
  content.push({ type: "text", text: buildArtUserText({ ...body, photos: body.photos?.slice(0, 6) }) });

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 32000,
          output_config: { effort: EFFORT },
          // se o modelo recusar o pedido, a API tenta de novo com um modelo de reserva
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [{ type: "text", text: ART_SYSTEM, cache_control: { type: "ephemeral" } }],
          messages: [{ role: "user", content }],
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode(`${ART_ERROR_MARK}Esse pedido não pôde ser atendido. Tente descrever de outro jeito.`));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode(`${ART_ERROR_MARK}A arte ficou grande demais. Tente um pedido mais simples.`));
        }
        console.info("[art]", MODEL, JSON.stringify(final.usage));
      } catch (e) {
        let msg = "Não foi possível gerar agora. Tente de novo em instantes.";
        if (e instanceof Anthropic.AuthenticationError) msg = "Chave da API do Claude inválida. Confira a ANTHROPIC_API_KEY.";
        else if (e instanceof Anthropic.RateLimitError) msg = "Muitos pedidos ao mesmo tempo. Tente de novo em 1 minuto.";
        else if (e instanceof Anthropic.APIError) msg = `Erro da API do Claude (${e.status}). Tente de novo.`;
        console.error("[art] erro:", e);
        controller.enqueue(encoder.encode(`${ART_ERROR_MARK}${msg}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Art-Remaining": String(credit.remaining),
      "X-Art-Limit": String(credit.limit),
    },
  });
}
