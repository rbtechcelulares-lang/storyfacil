import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { canUseArtGenerator } from "@/lib/art/allow";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? "";
const ADMINS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
const REQUIRE_PURCHASE = process.env.REQUIRE_PURCHASE ? process.env.REQUIRE_PURCHASE !== "false" : Boolean(SERVICE);

async function buyerActive(email: string) {
  if (ADMINS.includes(email) || !REQUIRE_PURCHASE) return true;
  if (!SERVICE) return false;
  try {
    const res = await fetch(`${URL_}/rest/v1/buyers?email=eq.${encodeURIComponent(email)}&select=status`, {
      headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
    });
    if (!res.ok) return false;
    const rows = (await res.json()) as { status: string }[];
    return rows.some((r) => r.status === "active");
  } catch {
    return false;
  }
}

/** Subdomínios do Gerador de Artes (ex.: gerador.seudominio.com.br). Configure com ART_SUBDOMAINS. */
const ART_SUBDOMAINS = (process.env.ART_SUBDOMAINS || "gerador,artes,ia")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

function isArtHost(host: string | null) {
  const h = (host ?? "").toLowerCase();
  return ART_SUBDOMAINS.some((sub) => h.startsWith(`${sub}.`));
}

/**
 * - No subdomínio do gerador, a página inicial abre o Gerador de Artes.
 * - Protege /app e /gerador: precisa estar logado (Supabase) e ter compra ativa.
 * - /gerador só abre para a conta autorizada (veja src/lib/art/allow.ts).
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const artHost = isArtHost(request.headers.get("host"));
  const protectedPath = path.startsWith("/app") || path.startsWith("/gerador") || (artHost && path === "/");
  if (!protectedPath) return NextResponse.next();

  // no subdomínio do gerador, "/" mostra o gerador
  const rewriteTo = artHost && path === "/" ? new URL("/gerador", request.url) : null;
  const pass = () => (rewriteTo ? NextResponse.rewrite(rewriteTo, { request }) : NextResponse.next({ request }));

  // sem Supabase configurado = modo demonstração (o próprio app cuida do login local)
  if (!URL_ || !ANON) return pass();

  let response = pass();
  const supabase = createServerClient(URL_, ANON, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(rewriteTo ? "/gerador" : path)}`;
    return NextResponse.redirect(url);
  }

  if (!(await buyerActive((user.email ?? "").toLowerCase()))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "?erro=acesso";
    return NextResponse.redirect(url);
  }

  // o Gerador de Artes é exclusivo da conta autorizada; os demais vão para o editor
  const wantsArt = path.startsWith("/gerador") || rewriteTo !== null;
  if (wantsArt && !(await canUseArtGenerator(user.email))) {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/", "/app/:path*", "/gerador/:path*"],
};
