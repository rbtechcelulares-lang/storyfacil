import "server-only";
import { ADMIN_EMAILS } from "../access";
import { SUPABASE_URL } from "../supabase/config";
import { SERVICE_KEY } from "../supabase/admin";

/** Limite de artes por pessoa por dia (ART_DAILY_LIMIT, padrão 15). Admins não têm limite. */
export const DAILY_LIMIT = Math.max(1, parseInt(process.env.ART_DAILY_LIMIT || "15", 10) || 15);

// reserva para quando não há Supabase (por instância do servidor)
const memory = new Map<string, number>();

function today() {
  // dia no fuso de Brasília
  return new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
}

async function readCount(key: string, day: string): Promise<number> {
  if (!SUPABASE_URL || !SERVICE_KEY) return memory.get(`${key}:${day}`) ?? 0;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/art_usage?key=eq.${encodeURIComponent(key)}&day=eq.${day}&select=count`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
    cache: "no-store",
  });
  if (!res.ok) return 0;
  const rows = (await res.json()) as { count: number }[];
  return rows[0]?.count ?? 0;
}

async function writeCount(key: string, day: string, count: number) {
  if (!SUPABASE_URL || !SERVICE_KEY) {
    memory.set(`${key}:${day}`, count);
    return;
  }
  await fetch(`${SUPABASE_URL}/rest/v1/art_usage?on_conflict=key,day`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({ key, day, count, updated_at: new Date().toISOString() }),
  });
}

/**
 * Consome 1 crédito do dia. `key` = e-mail (logado) ou IP (modo demonstração).
 * Retorna quantas ainda restam, ou null se o limite acabou.
 */
export async function consumeArtCredit(key: string, email?: string | null): Promise<{ remaining: number; limit: number } | null> {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return { remaining: DAILY_LIMIT, limit: DAILY_LIMIT };
  const day = today();
  const used = await readCount(key, day);
  if (used >= DAILY_LIMIT) return null;
  await writeCount(key, day, used + 1);
  return { remaining: DAILY_LIMIT - used - 1, limit: DAILY_LIMIT };
}
