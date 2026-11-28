import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * Webhook da Kiwify: libera o acesso quando a compra é aprovada e
 * bloqueia em reembolso/chargeback/cancelamento.
 *
 * Configure na Kiwify (Apps > Webhooks) a URL:
 *   https://SEU-DOMINIO/api/kiwify/webhook
 * e copie o "token" gerado para a variável KIWIFY_WEBHOOK_TOKEN na Vercel.
 */

type KiwifyPayload = {
  order_id?: string;
  order_status?: string;
  webhook_event_type?: string;
  Customer?: { email?: string; full_name?: string; first_name?: string };
  customer?: { email?: string; name?: string };
  Product?: { product_id?: string; product_name?: string };
  email?: string;
};

const ACTIVE = ["paid", "approved", "order_approved", "complete", "completed", "subscription_renewed", "active"];
const REVOKED = ["refunded", "order_refunded", "chargedback", "chargeback", "subscription_canceled", "canceled", "cancelled"];

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export async function POST(req: Request) {
  const token = process.env.KIWIFY_WEBHOOK_TOKEN ?? "";
  const raw = await req.text();
  const url = new URL(req.url);

  if (token) {
    const signature = url.searchParams.get("signature") ?? "";
    const queryToken = url.searchParams.get("token") ?? "";
    const expected = createHmac("sha1", token).update(raw).digest("hex");
    const ok = (signature && safeEqual(signature, expected)) || (queryToken && safeEqual(queryToken, token));
    if (!ok) return NextResponse.json({ error: "assinatura inválida" }, { status: 401 });
  }

  let body: KiwifyPayload;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const email = (body.Customer?.email ?? body.customer?.email ?? body.email ?? "").trim().toLowerCase();
  if (!email) return NextResponse.json({ ok: true, ignored: "sem e-mail" });

  const event = (body.webhook_event_type ?? "").toLowerCase();
  const status = (body.order_status ?? "").toLowerCase();
  let next: "active" | "revoked" | null = null;
  if (REVOKED.includes(event) || REVOKED.includes(status)) next = "revoked";
  else if (ACTIVE.includes(event) || ACTIVE.includes(status)) next = "active";
  if (!next) return NextResponse.json({ ok: true, ignored: event || status || "evento desconhecido" });

  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase não configurado" }, { status: 503 });

  const { error } = await admin.from("buyers").upsert(
    {
      email,
      name: body.Customer?.full_name ?? body.Customer?.first_name ?? body.customer?.name ?? null,
      status: next,
      order_id: body.order_id ?? null,
      product_id: body.Product?.product_id ?? null,
      last_event: event || status,
      raw: body,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, email, status: next });
}
