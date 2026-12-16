/**
 * Quem pode usar o Gerador de Artes (a IA que cria a arte por comando).
 * Os demais clientes usam só o editor com modelos e presets.
 *
 * Padrão: apenas a conta da RB Tech. O e-mail fica guardado como hash SHA-256
 * para não aparecer em texto no código (o repositório é público).
 * Para trocar ou liberar mais contas, defina na Vercel:
 *   ART_ALLOWED_EMAILS=email1@gmail.com,email2@gmail.com
 */
const DEFAULT_HASHES = ["58713fbc8afa9ef54a8a4d80e6dbd9e1443c0221fdf4dd3dab2527838ab90ac9"];

const ALLOWED = (process.env.ART_ALLOWED_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function canUseArtGenerator(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  if (ALLOWED.length) return ALLOWED.includes(e);
  return DEFAULT_HASHES.includes(await sha256(e));
}

/** Sem Supabase não dá para confirmar o e-mail: aí o gerador só abre rodando localmente. */
export const ART_DEMO_OPEN = process.env.NODE_ENV !== "production";

export const ART_EXCLUSIVE_MSG = "O Gerador de Artes é exclusivo da conta autorizada.";
