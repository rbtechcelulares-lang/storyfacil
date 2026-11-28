import { NextResponse } from "next/server";
import { generate, parseJsonLoose } from "@/lib/ai";
import { buildComposePrompt, normalizePlan, type ComposeRequest } from "@/lib/compose";
import { requireUser } from "@/lib/route-auth";

export const maxDuration = 60;

/** "Gerar com IA": devolve o plano da arte (modelo, textos dos stickers e dados do produto). */
export async function POST(req: Request) {
  const denied = await requireUser();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as ComposeRequest | null;
  if (!body || !Array.isArray(body.templates) || !body.templates.length) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }
  const out = await generate(buildComposePrompt(body), { image: body.image, json: true, temperature: 0.8 }, (t) => !!parseJsonLoose(t));
  if (!out) return NextResponse.json({ plan: null });
  const plan = normalizePlan(parseJsonLoose<Record<string, unknown>>(out.text) ?? {}, body);
  return NextResponse.json({ plan: plan ? { ...plan, provider: out.provider } : null });
}
