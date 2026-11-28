import "server-only";
import { NextResponse } from "next/server";
import { SUPABASE_ENABLED } from "./supabase/config";
import { supabaseServer } from "./supabase/server";

/** Nas rotas de IA: exige login quando o Supabase está configurado. Retorna a resposta de erro ou null. */
export async function requireUser() {
  if (!SUPABASE_ENABLED) return null;
  const supabase = await supabaseServer();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!data.user) return NextResponse.json({ error: "Faça login para usar a IA." }, { status: 401 });
  return null;
}
