export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Sem Supabase configurado o app roda em "modo demonstração" (login local). */
export const SUPABASE_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const CHECKOUT_URL = process.env.NEXT_PUBLIC_KIWIFY_CHECKOUT_URL ?? "";
export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "";

/** Preço exibido na página de vendas (pagamento único, acesso vitalício). */
export const PRICE = process.env.NEXT_PUBLIC_PRECO || "R$ 17,90";
/** Preço "de" riscado (opcional). */
export const PRICE_FROM = process.env.NEXT_PUBLIC_PRECO_DE ?? "";
