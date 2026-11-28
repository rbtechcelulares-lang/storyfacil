/** Lógica compartilhada da legenda (servidor e navegador). */

export type CaptionTone = "vendedor" | "divertido" | "elegante" | "urgente";

export const TONES: { value: CaptionTone; label: string; hint: string }[] = [
  { value: "vendedor", label: "Vendedor", hint: "persuasivo e direto" },
  { value: "urgente", label: "Urgência", hint: "escassez, só hoje" },
  { value: "divertido", label: "Divertido", hint: "leve, com emojis" },
  { value: "elegante", label: "Elegante", hint: "sofisticado" },
];

export type CaptionRequest = {
  storeType: string;
  storeContext: string;
  storeName?: string;
  instagram?: string;
  whatsapp?: string;
  city?: string;
  /** dados do produto já formatados: rótulo -> valor */
  product: Record<string, string>;
  /** textos que estão na arte */
  texts: string[];
  season?: string;
  tone: CaptionTone;
  hashtagsBase: string[];
  /** miniatura da arte (data URL JPEG) — usada quando a IA enxerga imagens */
  image?: string;
};

export type CaptionResult = { caption: string; hashtags: string[]; provider: string };

const TONE_GUIDE: Record<CaptionTone, string> = {
  vendedor: "persuasivo, confiante e direto ao ponto, focado em benefícios e no preço",
  urgente: "senso de urgência e escassez (estoque limitado, só hoje), sem exagerar",
  divertido: "leve, bem-humorado e próximo, usando emojis com moderação",
  elegante: "sofisticado, sensorial e premium, com poucas palavras e poucos emojis",
};

export function buildPrompt(r: CaptionRequest): string {
  const productLines = Object.entries(r.product)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");
  const texts = r.texts.filter(Boolean).map((t) => `- ${t.replace(/\n/g, " ")}`).join("\n");
  return [
    `Você é social media especialista em Instagram de varejo no Brasil.`,
    `Escreva UMA legenda de post do Instagram para uma ${r.storeContext}${r.storeName ? ` chamada "${r.storeName}"` : ""}${r.city ? `, em ${r.city}` : ""}.`,
    r.season ? `A campanha é de ${r.season}.` : "",
    ``,
    `Dados do produto/oferta (use somente estas informações, não invente especificações, preços ou condições):`,
    productLines || "- (sem dados)",
    texts ? `\nTextos que aparecem na arte:\n${texts}` : "",
    ``,
    `Tom: ${TONE_GUIDE[r.tone]}.`,
    `Regras:`,
    `- Português do Brasil, natural, sem soar robótico.`,
    `- Primeira linha é um gancho forte (até 8 palavras).`,
    `- 3 a 6 linhas curtas com os benefícios e a oferta (preço e parcelamento se houver).`,
    `- Termine com uma chamada para ação${r.whatsapp ? ` (WhatsApp ${r.whatsapp})` : ""}${r.instagram ? ` e mencione ${r.instagram}` : ""}, ex: "Chama no direct".`,
    `- Depois de uma linha em branco, escreva de 15 a 20 hashtags relevantes em português (mistura de nicho, produto${r.city ? ", cidade" : ""} e amplas), todas na mesma linha.`,
    `- Não use markdown, não use aspas, não explique nada: responda só com a legenda.`,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** Separa o texto da IA em legenda + hashtags. */
export function splitCaption(text: string): { caption: string; hashtags: string[] } {
  const clean = text
    .replace(/\r/g, "")
    .replace(/\*\*/g, "")
    .replace(/^["“]|["”]$/g, "")
    .trim();
  const tags = Array.from(new Set((clean.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.toLowerCase())));
  const body = clean
    .split("\n")
    .filter((l) => !/^(\s*#[\p{L}\p{N}_]+\s*)+$/u.test(l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { caption: body, hashtags: tags };
}

/** Legenda sem IA — usada se todos os provedores falharem. */
export function fallbackCaption(r: CaptionRequest): CaptionResult {
  const p = r.product;
  const title = Object.values(p)[0] ?? "Oferta especial";
  const hook =
    r.tone === "urgente"
      ? `⏰ Corre que é por tempo limitado!`
      : r.tone === "elegante"
        ? `✨ ${title}`
        : r.tone === "divertido"
          ? `Olha o que acabou de chegar 😍`
          : `🔥 ${title} com condição especial`;
  const lines = [hook, ""];
  const details = Object.entries(p)
    .filter(([k, v]) => v && !/pre[çc]o|parcel|juros/i.test(k))
    .slice(1, 5)
    .map(([, v]) => `✅ ${v}`);
  lines.push(...details);
  if (p["Preço"]) lines.push("", `💰 Por ${p["Preço"]}${p["Parcelamento"] ? ` ${p["Parcelamento"]}` : ""}`);
  if (r.season) lines.push(`🎉 Especial ${r.season}`);
  lines.push("", r.whatsapp ? `📲 Chama no WhatsApp ${r.whatsapp} ou no direct!` : `📲 Chama no direct e garanta o seu!`);
  if (r.instagram) lines.push(r.instagram);
  const city = r.city ? [slug(r.city), `${r.hashtagsBase[0] ?? "loja"}${slug(r.city)}`] : [];
  const tags = Array.from(new Set([...r.hashtagsBase, ...city, slug(title), "ofertas", "promocao", "compreagora"]))
    .filter(Boolean)
    .slice(0, 18)
    .map((t) => `#${t}`);
  return { caption: lines.join("\n"), hashtags: tags, provider: "modelo pronto" };
}
