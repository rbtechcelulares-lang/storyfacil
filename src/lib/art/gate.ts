import "server-only";
import { SUPABASE_ENABLED } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";
import { ART_DEMO_OPEN, ART_EXCLUSIVE_MSG, canUseArtGenerator } from "./allow";

type Gate = { ok: true; email: string | null } | { ok: false; status: number; error: string };

/** Confere se quem chamou pode usar o Gerador de Artes. */
export async function artGate(): Promise<Gate> {
  if (SUPABASE_ENABLED) {
    const supabase = await supabaseServer();
    const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) return { ok: false, status: 401, error: "Faça login para usar o gerador." };
    const email = data.user.email ?? null;
    if (!(await canUseArtGenerator(email))) return { ok: false, status: 403, error: ART_EXCLUSIVE_MSG };
    return { ok: true, email };
  }
  if (ART_DEMO_OPEN) return { ok: true, email: null };
  return { ok: false, status: 403, error: "O Gerador de Artes precisa do login real (Supabase) configurado." };
}
