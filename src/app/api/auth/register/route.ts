import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { CHECKOUT_URL } from "@/lib/supabase/config";

/**
 * Primeiro acesso: cria a conta (e-mail + senha) só para quem comprou.
 * A conta já nasce confirmada, então não depende de envio de e-mail.
 */
export async function POST(req: Request) {
  const admin = supabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Login ainda não configurado no servidor." }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Digite um e-mail válido." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "A senha precisa ter pelo menos 6 caracteres." }, { status: 400 });
  }
  if (!(await hasAccess(email))) {
    return NextResponse.json(
      {
        error: "Não encontramos uma compra aprovada com esse e-mail. Use o mesmo e-mail da compra na Kiwify.",
        checkout: CHECKOUT_URL || undefined,
      },
      { status: 403 },
    );
  }
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return NextResponse.json(
      { error: exists ? "Esse e-mail já tem cadastro. Entre com sua senha ou use “Esqueci minha senha”." : error.message },
      { status: exists ? 409 : 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
