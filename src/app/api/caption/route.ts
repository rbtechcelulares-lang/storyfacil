import { NextResponse } from "next/server";
import { generate } from "@/lib/ai";
import { buildPrompt, fallbackCaption, splitCaption, type CaptionRequest, type CaptionResult } from "@/lib/caption";
import { requireUser } from "@/lib/route-auth";

export const maxDuration = 60;

export async function POST(req: Request) {
  const denied = await requireUser();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as CaptionRequest | null;
  if (!body || !body.product) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });

  const out = await generate(buildPrompt(body), { image: body.image }, (t) => t.length > 40);
  if (!out) return NextResponse.json(fallbackCaption(body));
  const { caption, hashtags } = splitCaption(out.text);
  const result: CaptionResult = {
    caption,
    hashtags: hashtags.length >= 5 ? hashtags : fallbackCaption(body).hashtags,
    provider: out.provider,
  };
  return NextResponse.json(result);
}
