import "server-only";
import { SUPABASE_URL } from "./supabase/config";
import { SERVICE_KEY } from "./supabase/admin";

export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/** Exige compra aprovada na Kiwify (padrão: sim, quando há chave de serviço). */
export const REQUIRE_PURCHASE = process.env.REQUIRE_PURCHASE ? process.env.REQUIRE_PURCHASE !== "false" : Boolean(SERVICE_KEY);

/**
 * Verifica se o e-mail tem acesso (compra ativa na tabela `buyers` ou admin).
 * Usa fetch direto no PostgREST para funcionar também no proxy.
 */
export async function hasAccess(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  if (ADMIN_EMAILS.includes(e)) return true;
  if (!REQUIRE_PURCHASE) return true;
  if (!SUPABASE_URL || !SERVICE_KEY) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/buyers?email=eq.${encodeURIComponent(e)}&select=status`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const rows = (await res.json()) as { status: string }[];
    return rows.some((r) => r.status === "active");
  } catch {
    return false;
  }
}
