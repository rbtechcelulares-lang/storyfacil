import { NextResponse } from "next/server";
import { artGate } from "@/lib/art/gate";

/** Diz ao app se a pessoa logada pode ver o Gerador de Artes. */
export async function GET() {
  const gate = await artGate();
  if (!gate.ok) return NextResponse.json({ allowed: false }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ allowed: true, ready: Boolean(process.env.ANTHROPIC_API_KEY) }, { headers: { "Cache-Control": "no-store" } });
}
