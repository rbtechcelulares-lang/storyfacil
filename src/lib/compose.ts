/** "Gerar com IA": a IA entende a oferta e monta o plano da arte. */

import { parseMoney } from "./money";
import type { StoreType } from "./stores";
import type { CtaIcon, FormatId } from "./types";

export type ExtraSticker = "notify" | "chat" | "stock" | "countdown" | "none";

export type ComposeRequest = {
  storeContext: string;
  storeName?: string;
  fields: { key: string; label: string }[];
  product: Record<string, string>;
  description?: string;
  templates: { id: string; name: string; description: string }[];
  format: FormatId;
  season?: string;
  photoCount: number;
  image?: string;
  /** prontos mais usados no nicho (a IA usa como referência) */
  presets?: { badges: string[]; ribbons: string[]; ctas: string[]; headlines: string[]; chats: string[] };
};

export type ComposePlan = {
  product?: Record<string, string>;
  templateId: string;
  hook: string;
  badge: string;
  chips: string[];
  cta: string;
  ctaIcon: Exclude<CtaIcon, "none">;
  ribbon: string;
  extra: ExtraSticker;
  notifyTitle: string;
  notifyText: string;
  chatAsk: string;
  chatReply: string;
  stockText: string;
  stockPercent: number;
  countdownLabel: string;
  provider?: string;
};

export const COMMERCIAL_KEYS = ["preco", "precoAntigo", "parcelas", "valorParcela", "semJuros"];

export function buildComposePrompt(r: ComposeRequest): string {
  const fieldList = [
    ...r.fields.map((f) => `"${f.key}" (${f.label})`),
    `"preco" (preço à vista, só o número, ex: 2499 ou 2.499,90)`,
    `"precoAntigo" (preço "de", só se houver)`,
    `"parcelas" (número de parcelas, ex: 12)`,
    `"valorParcela" (valor de cada parcela, só se o lojista informou, ex: 299,90)`,
    `"semJuros" ("1" se for sem juros, senão "")`,
  ].join(", ");
  const current = Object.entries(r.product)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
  const templates = r.templates.map((t) => `- ${t.id}: ${t.name} — ${t.description}`).join("\n");
  const flat = (a: string[]) => a.map((x) => x.replace(/\n/g, " ")).join(" | ");
  const presets = r.presets
    ? [
        `Prontos mais usados nesse nicho (prefira usar ou adaptar estes, são a linguagem do segmento):`,
        `- Selos: ${flat(r.presets.badges)}`,
        `- Faixas: ${flat(r.presets.ribbons)}`,
        `- Botões: ${flat(r.presets.ctas)}`,
        `- Títulos: ${flat(r.presets.headlines)}`,
        `- Conversas típicas de clientes: ${flat(r.presets.chats)}`,
      ].join("\n")
    : "";
  return [
    `Você é diretor de arte de stories de varejo no Instagram (Brasil). Monte o plano de uma arte de oferta para uma ${r.storeContext}${r.storeName ? ` chamada "${r.storeName}"` : ""}.`,
    r.description
      ? `O lojista descreveu a oferta assim (PRIORIDADE MÁXIMA, extraia os dados daqui): "${r.description}"`
      : `Dados do produto já preenchidos: ${current || "(nenhum)"}`,
    r.season ? `Campanha: ${r.season}.` : "",
    r.image ? `Use também a imagem anexada para entender o produto.` : "",
    `A arte tem ${r.photoCount > 1 ? `${r.photoCount} fotos (colagem)` : r.photoCount === 1 ? "1 foto" : "nenhuma foto ainda"} e formato ${r.format === "story" ? "Story 9:16" : "Post"}.`,
    ``,
    presets,
    ``,
    `Modelos disponíveis (escolha o que melhor vende essa oferta):`,
    templates,
    ``,
    `Responda SOMENTE com um JSON válido, sem comentários, com estas chaves:`,
    `{`,
    `  "product": { ${r.description ? `preencha com os dados extraídos da descrição usando as chaves: ${fieldList}. Deixe "" o que não foi informado. NÃO invente` : "deixe vazio {}"} },`,
    `  "templateId": "id de um dos modelos acima",`,
    `  "hook": "gancho curto e chamativo, até 4 palavras",`,
    `  "badge": "selo curto, até 3 palavras, MAIÚSCULAS",`,
    `  "chips": ["até 3 benefícios curtos, até 4 palavras cada, tirados dos dados"],`,
    `  "cta": "chamada para ação, até 4 palavras, MAIÚSCULAS",`,
    `  "ctaIcon": "whatsapp | direct | arrow | link | cart",`,
    `  "ribbon": "frase de faixa, até 4 palavras, MAIÚSCULAS",`,
    `  "extra": "notify | chat | stock | countdown | none (um sticker extra que reforce a venda)",`,
    `  "notifyTitle": "título de notificação de celular, até 6 palavras, pode ter 1 emoji",`,
    `  "notifyText": "texto da notificação, 1 frase curta",`,
    `  "chatAsk": "pergunta típica de cliente sobre esse produto, curta, com 1 emoji",`,
    `  "chatReply": "resposta curta da loja, com o preço se houver",`,
    `  "stockText": "texto de escassez, até 3 palavras",`,
    `  "stockPercent": número entre 70 e 95,`,
    `  "countdownLabel": "chamada da contagem, até 5 palavras"`,
    `}`,
    `Regras: português do Brasil, linguagem de vendedor real (nada robótico), sem inventar preços, especificações ou condições que não foram dadas.`,
    `Dicas de escolha: desconto/promoção relâmpago → contagem ou relampago; seminovo/usado → seminovo ou ficha; lançamento/novidade → chegou ou notificacao; produto com dúvidas frequentes → conversa; serviço de assistência → servico ou orcamento; visual premium → tech ou minimal.`,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const str = (v: unknown, max = 60) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const ICONS = ["whatsapp", "direct", "arrow", "link", "cart"];
const EXTRAS = ["notify", "chat", "stock", "countdown", "none"];

/** Valida e normaliza a resposta da IA. */
export function normalizePlan(raw: Record<string, unknown>, r: ComposeRequest): ComposePlan | null {
  const ids = r.templates.map((t) => t.id);
  const templateId = typeof raw.templateId === "string" && ids.includes(raw.templateId) ? raw.templateId : ids[0];
  if (!templateId) return null;
  const allowed = new Set([...r.fields.map((f) => f.key), ...COMMERCIAL_KEYS]);
  let product: Record<string, string> | undefined;
  if (r.description && raw.product && typeof raw.product === "object") {
    product = {};
    for (const [k, v] of Object.entries(raw.product as Record<string, unknown>)) {
      if (!allowed.has(k)) continue;
      const val = typeof v === "number" ? String(v) : str(v, 80);
      if (val) product[k] = k === "semJuros" ? (/^(1|sim|true)$/i.test(val) ? "1" : "") : val;
    }
  }
  const chips = Array.isArray(raw.chips) ? raw.chips.map((c) => str(c, 32)).filter(Boolean).slice(0, 3) : [];
  const pct = Number(raw.stockPercent);
  return {
    product,
    templateId,
    hook: str(raw.hook, 40),
    badge: str(raw.badge, 28).toUpperCase(),
    chips,
    cta: str(raw.cta, 28).toUpperCase(),
    ctaIcon: (ICONS.includes(String(raw.ctaIcon)) ? raw.ctaIcon : "direct") as ComposePlan["ctaIcon"],
    ribbon: str(raw.ribbon, 34).toUpperCase(),
    extra: (EXTRAS.includes(String(raw.extra)) ? raw.extra : "none") as ExtraSticker,
    notifyTitle: str(raw.notifyTitle, 60),
    notifyText: str(raw.notifyText, 110),
    chatAsk: str(raw.chatAsk, 70),
    chatReply: str(raw.chatReply, 70),
    stockText: str(raw.stockText, 28),
    stockPercent: Number.isFinite(pct) ? Math.max(50, Math.min(98, Math.round(pct))) : 86,
    countdownLabel: str(raw.countdownLabel, 32),
  };
}

/** Extração simples (sem IA) a partir da descrição do lojista. */
export function extractFromText(text: string, store: StoreType): Record<string, string> {
  const out: Record<string, string> = {};
  const t = text.replace(/\s+/g, " ").trim();
  const parcelas = t.match(/(\d{1,2})\s*x/i);
  if (parcelas) out.parcelas = parcelas[1];
  const valorParcela = t.match(/\d{1,2}\s*x\s*(?:de\s*)?R?\$?\s*([\d.]+(?:,\d{1,2})?)/i);
  if (valorParcela) out.valorParcela = valorParcela[1];
  if (/sem juros/i.test(t)) out.semJuros = "1";
  const de = t.match(/de\s*R?\$?\s*([\d.]+(?:,\d{1,2})?)\s*(?:por|→|->)/i);
  if (de) out.precoAntigo = de[1];
  const money = [...t.matchAll(/R\$\s*([\d.]+(?:,\d{1,2})?)|(?:por|apenas|só)\s*([\d.]+(?:,\d{1,2})?)/gi)].map((m) => m[1] ?? m[2]);
  const candidates = money.length ? money : [...t.matchAll(/\b(\d{1,3}(?:\.\d{3})+(?:,\d{2})?|\d{3,5}(?:,\d{2})?)\b/g)].map((m) => m[1]);
  const price = candidates.filter((c) => c !== out.precoAntigo && c !== out.valorParcela).pop();
  if (price && (parseMoney(price) ?? 0) >= 10) out.preco = price;
  const parts = t
    .split(/[,;|\n]| - | – /)
    .map((s) => s.trim())
    .filter((s) => s && !/R\$|\d+\s*x|sem juros/i.test(s));
  if (parts[0]) out[store.titleKey] = parts[0].slice(0, 40);
  const detailKeys = [store.subKey, ...store.detailKeys].filter((k, i, a) => k !== store.titleKey && a.indexOf(k) === i);
  parts.slice(1).forEach((p, i) => {
    if (detailKeys[i]) out[detailKeys[i]] = p.slice(0, 40);
  });
  return out;
}

/** Plano sem IA (quando nenhum provedor responde). */
export function fallbackPlan(r: ComposeRequest, store: StoreType): ComposePlan {
  const product = r.description ? extractFromText(r.description, store) : undefined;
  const data = product ?? r.product;
  const hasDiscount = !!data.precoAntigo && (parseMoney(data.precoAntigo) ?? 0) > (parseMoney(data.preco) ?? 0);
  const ids = r.templates.map((t) => t.id);
  const pick = (...want: string[]) => want.find((w) => ids.includes(w)) ?? ids[0];
  const templateId = hasDiscount ? pick("contagem", "relampago") : pick(...store.featured);
  const chips = store.detailKeys.map((k) => data[k]).filter(Boolean).slice(0, 3) as string[];
  const title = data[store.titleKey] || "";
  return {
    product,
    templateId,
    hook: hasDiscount ? "Preço baixou!" : "Acabou de chegar",
    badge: store.phrases.badges[0].replace(/\n/g, " "),
    chips,
    cta: store.phrases.ctas[0],
    ctaIcon: "direct",
    ribbon: store.phrases.ribbons[0],
    extra: hasDiscount ? "none" : "stock",
    notifyTitle: title ? `${title} chegou 🔥` : "Oferta nova 🔥",
    notifyText: "Toque para garantir o seu antes que acabe.",
    chatAsk: title ? `Ainda tem o ${title}? 😍` : "Ainda tem? 😍",
    chatReply: "Tem sim! Chama que eu separo 🔥",
    stockText: "Últimas unidades",
    stockPercent: 86,
    countdownLabel: "A oferta acaba em",
    provider: "modelo pronto",
  };
}
