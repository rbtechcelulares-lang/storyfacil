import { at, badge, chat, countdown, cta, headline, list, logo, notify, price, ribbon, stock } from "./elements";
import type { StoreType } from "./stores";
import type { BgStyle, El, FormatId, PhotoLayout, Rect, StoreTypeId } from "./types";

export type Template = {
  id: string;
  name: string;
  description: string;
  stores: "all" | StoreTypeId[];
  layout: PhotoLayout;
  bg: BgStyle;
  shade: number;
  frame?: Partial<Record<FormatId, Rect>>;
  build: (s: StoreType) => El[];
};

/** Quadros padrão da foto por layout e formato. */
export const DEFAULT_FRAMES: Record<PhotoLayout, Record<FormatId, Rect>> = {
  cover: { story: [0, 0, 1, 1], post: [0, 0, 1, 1], square: [0, 0, 1, 1] },
  card: { story: [0.08, 0.22, 0.92, 0.7], post: [0.14, 0.16, 0.86, 0.72], square: [0.2, 0.15, 0.8, 0.72] },
  split: { story: [0, 0, 1, 0.58], post: [0, 0, 1, 0.53], square: [0, 0, 1, 0.5] },
  arch: { story: [0.14, 0.16, 0.86, 0.64], post: [0.26, 0.1, 0.74, 0.66], square: [0.3, 0.08, 0.7, 0.64] },
};

export function frameFor(layout: PhotoLayout, format: FormatId, override?: Partial<Record<FormatId, Rect>>): Rect {
  return override?.[format] ?? DEFAULT_FRAMES[layout][format];
}

export const TEMPLATES: Template[] = [
  {
    id: "tech",
    name: "Tech Glass",
    description: "Vidro fosco, degradê e selo moderno",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.5,
    build: (s) => [
      badge({ text: "OFERTA\nEXCLUSIVA", shape: "ring", role: "season" }, at([0.8, 0.17, 0.85], [0.84, 0.15, 0.68], undefined, 10)),
      headline({ text: "{titulo}", size: 112, style: "gradient" }, at([0.5, 0.55, 1], [0.5, 0.48, 0.82])),
      list({ style: "glass" }, at([0.5, 0.625, 0.8], [0.5, 0.58, 0.68])),
      price({ style: "glass", label: "por apenas" }, at([0.5, 0.757, 0.85], [0.5, 0.775, 0.72])),
      cta({ text: s.phrases.ctas[0], style: "link", icon: "direct" }, at([0.5, 0.872, 0.82], [0.5, 0.94, 0.66])),
    ],
  },
  {
    id: "notificacao",
    name: "Notificação",
    description: "Sticker de notificação do iPhone",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.35,
    build: (s) => [
      notify({}, at([0.5, 0.2, 1], [0.5, 0.13, 0.85])),
      badge({ text: "OFERTA EXCLUSIVA", shape: "pill", bg: "none", role: "season" }, at([0.5, 0.63, 0.9], [0.5, 0.6, 0.75])),
      price({ style: "card", label: "" }, at([0.5, 0.735, 0.95], [0.5, 0.775, 0.78])),
      cta({ text: s.phrases.ctas[1] ?? s.phrases.ctas[0], style: "gradient", icon: "whatsapp" }, at([0.5, 0.845, 0.9], [0.5, 0.935, 0.72])),
    ],
  },
  {
    id: "conversa",
    name: "Conversa",
    description: "Cliente pergunta, a loja responde",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.42,
    build: (s) => [
      headline({ text: "{titulo}", font: "sora", size: 64, style: "glass" }, at([0.5, 0.16, 1], [0.5, 0.09, 0.82])),
      chat({}, at([0.5, 0.6, 1], [0.5, 0.56, 0.85])),
      cta({ text: s.phrases.ctas[0], style: "gradient", icon: "direct" }, at([0.5, 0.79, 0.95], [0.5, 0.86, 0.8])),
    ],
  },
  {
    id: "contagem",
    name: "Contagem Regressiva",
    description: "Urgência com contador estilo Instagram",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.48,
    build: () => [
      badge({ text: "OFERTA RELÂMPAGO", shape: "pill", role: "season" }, at([0.5, 0.15, 0.95], [0.5, 0.08, 0.78])),
      headline({ text: "{titulo}", size: 104, style: "plain" }, at([0.5, 0.48, 1], [0.5, 0.4, 0.8])),
      price({ style: "gradient", label: "" }, at([0.5, 0.6, 0.9], [0.5, 0.57, 0.72])),
      countdown({ label: "A oferta acaba em" }, at([0.5, 0.785, 0.85], [0.5, 0.84, 0.7])),
    ],
  },
  {
    id: "relampago",
    name: "Oferta Relâmpago",
    description: "Fita no topo, título, preço e botão",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.5,
    build: (s) => [
      ribbon({ text: "OFERTA RELÂMPAGO", style: "gradient", role: "season" }, at([0.5, 0.16, 1], [0.5, 0.08, 0.85], undefined, -4)),
      headline({ text: "{titulo}", size: 112, uppercase: true }, at([0.5, 0.5, 1], [0.5, 0.42, 0.85])),
      headline({ text: "{sub}", font: "inter", size: 42, style: "glass" }, at([0.5, 0.585, 1], [0.5, 0.535, 0.85])),
      price({ style: "glass" }, at([0.5, 0.7, 0.95], [0.5, 0.735, 0.8])),
      cta({ text: s.phrases.ctas[0], style: "gradient" }, at([0.5, 0.82, 0.9], [0.5, 0.925, 0.76])),
    ],
  },
  {
    id: "destaque",
    name: "Preço em Destaque",
    description: "Foto em cima, painel com preço grande",
    stores: "all",
    layout: "split",
    bg: "dark",
    shade: 0,
    build: () => [
      badge({ text: "OFERTA\nEXCLUSIVA", shape: "sticker", role: "season" }, at([0.8, 0.14, 0.9], [0.84, 0.13, 0.7], undefined, 10)),
      list({ style: "chips", bg: "light", color: "auto" }, at([0.5, 0.58, 0.85], [0.5, 0.53, 0.72])),
      headline({ text: "{titulo}", size: 100, color: "auto" }, at([0.5, 0.655, 1], [0.5, 0.63, 0.78])),
      price({ bg: "none", color: "light", accent: "accent", label: "" }, at([0.5, 0.775, 1.05], [0.5, 0.815, 0.82])),
    ],
  },
  {
    id: "card",
    name: "Vitrine Clean",
    description: "Foto em card sobre fundo colorido",
    stores: "all",
    layout: "card",
    bg: "gradient",
    shade: 0,
    build: (s) => [
      headline({ text: "{titulo}", size: 92, color: "auto" }, at([0.5, 0.155, 1], [0.5, 0.08, 0.72])),
      badge({ text: "OFERTA EXCLUSIVA", shape: "pill", bg: "none", role: "season" }, at([0.5, 0.225, 0.85], [0.5, 0.155, 0.68])),
      price({ style: "card", label: "" }, at([0.5, 0.74, 0.95], [0.5, 0.8, 0.75])),
      cta({ text: s.phrases.ctas[0], style: "link", icon: "direct" }, at([0.5, 0.85, 0.85], [0.5, 0.94, 0.66])),
    ],
  },
  {
    id: "exclusiva",
    name: "Selo Exclusivo",
    description: "Selo adesivo grande + preço",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.4,
    build: (s) => [
      badge({ text: "OFERTA\nEXCLUSIVA", shape: "sticker", role: "season" }, at([0.28, 0.22, 1.15], [0.22, 0.2, 0.88], undefined, -10)),
      headline({ text: "{titulo}", size: 92, style: "highlight", bg: "light", color: "auto" }, at([0.5, 0.6, 1], [0.5, 0.58, 0.8])),
      price({ style: "pill", bg: "light", color: "auto", accent: "primary" }, at([0.5, 0.715, 1], [0.5, 0.75, 0.82])),
      cta({ text: s.phrases.ctas[1] ?? s.phrases.ctas[0], icon: "whatsapp", style: "gradient" }, at([0.5, 0.815, 0.9], [0.5, 0.915, 0.76])),
    ],
  },
  {
    id: "chegou",
    name: "Chegou Novidade",
    description: "CHEGOU! em neon + preço",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.5,
    build: () => [
      headline({ text: "CHEGOU!", font: "unbounded", size: 150, style: "neon", color: "primary" }, at([0.5, 0.2, 1], [0.5, 0.13, 0.78], undefined, -4)),
      headline({ text: "{titulo}", size: 76, style: "glass" }, at([0.5, 0.62, 1], [0.5, 0.64, 0.8])),
      price({ style: "card", label: "" }, at([0.5, 0.74, 0.95], [0.5, 0.82, 0.75])),
    ],
  },
  {
    id: "ultimas",
    name: "Últimas Unidades",
    description: "Barra de estoque + fita de urgência",
    stores: "all",
    layout: "cover",
    bg: "dark",
    shade: 0.45,
    build: () => [
      headline({ text: "{titulo}", size: 104, style: "shadow" }, at([0.5, 0.2, 1], [0.5, 0.12, 0.8])),
      price({ style: "glass", label: "" }, at([0.5, 0.34, 0.95], [0.5, 0.31, 0.78])),
      stock({ text: "Últimas unidades", percent: 88 }, at([0.5, 0.7, 1], [0.5, 0.72, 0.82])),
      ribbon({ text: "SÓ HOJE", style: "gradient", role: "season" }, at([0.5, 0.8, 0.85], [0.5, 0.86, 0.72], undefined, -3)),
    ],
  },
  {
    id: "minimal",
    name: "Minimal Elegante",
    description: "Arco, tipografia fina e preço discreto",
    stores: "all",
    layout: "arch",
    bg: "light",
    shade: 0,
    build: () => [
      logo(at([0.5, 0.1, 0.55], [0.5, 0.05, 0.4])),
      headline({ text: "{sub}", font: "inter", size: 30, letterSpacing: 8, uppercase: true, color: "auto" }, at([0.5, 0.69, 1], [0.5, 0.71, 0.85])),
      headline({ text: "{titulo}", font: "playfair", size: 96, color: "auto" }, at([0.5, 0.75, 1], [0.5, 0.79, 0.78])),
      price({ style: "pill", bg: "primary", color: "auto", accent: "auto", label: "" }, at([0.5, 0.84, 0.85], [0.5, 0.9, 0.68])),
    ],
  },
  {
    id: "ficha",
    name: "Ficha Técnica",
    description: "Especificações com check + preço",
    stores: ["iphone", "celulares", "xiaomi"],
    layout: "card",
    bg: "dark",
    shade: 0,
    frame: { story: [0.08, 0.13, 0.92, 0.5], post: [0.05, 0.06, 0.5, 0.94], square: [0.05, 0.06, 0.5, 0.94] },
    build: (s) => [
      badge({ text: s.phrases.badges[0], shape: "ring" }, at([0.84, 0.15, 0.62], [0.12, 0.13, 0.5], undefined, 10)),
      headline({ text: "{titulo}", size: 78, color: "auto" }, at([0.5, 0.555, 1], [0.755, 0.17, 0.62])),
      headline({ text: "{sub}", font: "inter", size: 38, style: "glass" }, at([0.5, 0.61, 1], [0.755, 0.28, 0.7])),
      list({ style: "checks", color: "light", accent: "accent", align: "left" }, at([0.5, 0.69, 0.95], [0.755, 0.45, 0.6])),
      price({ style: "glass", label: "" }, at([0.5, 0.815, 0.85], [0.755, 0.75, 0.56])),
    ],
  },
  {
    id: "seminovo",
    name: "Seminovo Premium",
    description: "Título elegante, selos e preço em card",
    stores: ["iphone", "celulares"],
    layout: "cover",
    bg: "dark",
    shade: 0.55,
    build: (s) => [
      headline({ text: "Seminovo\nPremium", font: "playfair", size: 112, color: "light" }, at([0.5, 0.21, 1], [0.5, 0.13, 0.72])),
      headline({ text: "{titulo}", font: "inter", size: 50, style: "glass" }, at([0.5, 0.57, 1], [0.5, 0.55, 0.85])),
      list({ style: "glass" }, at([0.5, 0.635, 0.88], [0.5, 0.64, 0.76])),
      price({ style: "card", label: "" }, at([0.5, 0.75, 0.9], [0.5, 0.81, 0.74])),
      cta({ text: s.phrases.ctas[0], style: "link", icon: "direct" }, at([0.5, 0.855, 0.82], [0.5, 0.945, 0.62])),
    ],
  },
  {
    id: "servico",
    name: "Serviço do Dia",
    description: "Serviço, aparelho, garantia e preço",
    stores: ["assistencia"],
    layout: "split",
    bg: "gradient",
    shade: 0,
    build: (s) => [
      badge({ text: "GARANTIA\n90 DIAS", shape: "sticker" }, at([0.84, 0.13, 0.72], [0.86, 0.13, 0.56], undefined, 10)),
      price({ style: "card", label: "a partir de" }, at([0.74, 0.5, 0.72], [0.78, 0.44, 0.56], undefined, 4)),
      headline({ text: "{titulo}", size: 100, color: "auto" }, at([0.5, 0.635, 1], [0.5, 0.6, 0.78])),
      headline({ text: "{sub}", font: "inter", size: 40, style: "glass" }, at([0.5, 0.7, 1], [0.5, 0.68, 0.8])),
      list({ style: "checks", color: "auto", accent: "light", align: "left" }, at([0.5, 0.775, 0.92], [0.5, 0.8, 0.72])),
      cta({ text: s.phrases.ctas[0], icon: "whatsapp", style: "link" }, at([0.5, 0.86, 0.82], [0.5, 0.935, 0.66])),
    ],
  },
  {
    id: "orcamento",
    name: "Orçamento Grátis",
    description: "Chamada para orçamento no WhatsApp",
    stores: ["assistencia"],
    layout: "cover",
    bg: "dark",
    shade: 0.5,
    build: (s) => [
      notify({ title: "Orçamento grátis 🔧", text: "Conserto na hora com garantia. Chama no WhatsApp!" }, at([0.5, 0.2, 1], [0.5, 0.13, 0.85])),
      headline({ text: s.phrases.headlines[0], size: 104, style: "shadow" }, at([0.5, 0.54, 1], [0.5, 0.5, 0.8])),
      list({ text: s.phrases.lists[0], style: "glass" }, at([0.5, 0.655, 0.9], [0.5, 0.665, 0.78])),
      cta({ text: s.phrases.ctas[0], icon: "whatsapp", style: "gradient" }, at([0.5, 0.77, 0.95], [0.5, 0.83, 0.8])),
    ],
  },
  {
    id: "look",
    name: "Look do Dia",
    description: "Título cursivo, peças e preço",
    stores: ["roupas"],
    layout: "cover",
    bg: "dark",
    shade: 0.38,
    build: (s) => [
      headline({ text: "Look do dia", font: "vibes", size: 170, color: "light", style: "shadow" }, at([0.5, 0.17, 1], [0.5, 0.11, 0.72])),
      headline({ text: "{titulo}", font: "inter", size: 48, style: "glass" }, at([0.5, 0.6, 1], [0.5, 0.58, 0.85])),
      list({ style: "chips", bg: "light", color: "auto" }, at([0.5, 0.665, 0.82], [0.5, 0.665, 0.7])),
      price({ style: "card", label: "" }, at([0.5, 0.79, 0.85], [0.5, 0.835, 0.7])),
      cta({ text: s.phrases.ctas[1] ?? s.phrases.ctas[0], style: "link", icon: "arrow" }, at([0.5, 0.882, 0.72], [0.5, 0.955, 0.58])),
    ],
  },
  {
    id: "colecao",
    name: "Nova Coleção",
    description: "Arco elegante com chamada de coleção",
    stores: ["roupas", "oculos", "perfumes"],
    layout: "arch",
    bg: "light",
    shade: 0,
    build: () => [
      price({ style: "card", label: "" }, at([0.76, 0.6, 0.72], [0.76, 0.6, 0.56], undefined, 6)),
      headline({ text: "Nova\nColeção", font: "playfair", size: 116, color: "auto" }, at([0.5, 0.735, 1], [0.5, 0.79, 0.72])),
      headline({ text: "{titulo}", font: "inter", size: 32, letterSpacing: 5, uppercase: true, color: "auto" }, at([0.5, 0.835, 1], [0.5, 0.925, 0.8])),
    ],
  },
  {
    id: "oculos",
    name: "Óculos em Destaque",
    description: "Marca, modelo, lentes e preço",
    stores: ["oculos"],
    layout: "card",
    bg: "gradient",
    shade: 0,
    frame: { story: [0.08, 0.26, 0.92, 0.66], post: [0.12, 0.2, 0.88, 0.71], square: [0.2, 0.2, 0.8, 0.71] },
    build: (s) => [
      headline({ text: "{sub}", font: "inter", size: 34, letterSpacing: 10, uppercase: true, color: "auto" }, at([0.5, 0.14, 1], [0.5, 0.055, 0.8])),
      headline({ text: "{titulo}", size: 92, color: "auto" }, at([0.5, 0.2, 1], [0.5, 0.125, 0.72])),
      badge({ text: s.phrases.badges[1], shape: "sticker" }, at([0.84, 0.27, 0.72], [0.86, 0.22, 0.56], undefined, 10)),
      list({ text: "{lente}", style: "glass" }, at([0.5, 0.705, 0.95], [0.5, 0.77, 0.75])),
      price({ style: "card", label: "" }, at([0.5, 0.8, 0.9], [0.5, 0.885, 0.7])),
    ],
  },
  {
    id: "perfume",
    name: "Fragrância",
    description: "Elegante: marca, notas e preço",
    stores: ["perfumes"],
    layout: "arch",
    bg: "dark",
    shade: 0,
    build: () => [
      headline({ text: "{sub}", font: "inter", size: 34, letterSpacing: 14, uppercase: true, color: "accent" }, at([0.5, 0.115, 1], [0.5, 0.05, 0.8])),
      badge({ text: "100%\nORIGINAL", shape: "ring" }, at([0.8, 0.58, 0.72], [0.76, 0.6, 0.54], undefined, 10)),
      headline({ text: "{titulo}", font: "playfair", size: 120, color: "light" }, at([0.5, 0.705, 1], [0.5, 0.75, 0.72])),
      headline({ text: "{notas}", font: "inter", size: 32, color: "accent" }, at([0.5, 0.765, 1], [0.5, 0.82, 0.8])),
      price({ style: "glass", label: "" }, at([0.5, 0.85, 0.82], [0.5, 0.91, 0.66])),
    ],
  },
  {
    id: "global",
    name: "Versão Global",
    description: "Selo global, specs e preço em destaque",
    stores: ["xiaomi"],
    layout: "split",
    bg: "solid",
    shade: 0,
    build: () => [
      badge({ text: "VERSÃO\nGLOBAL", shape: "sticker" }, at([0.8, 0.14, 0.9], [0.84, 0.13, 0.7], undefined, 10)),
      headline({ text: "{titulo}", size: 96, color: "auto" }, at([0.5, 0.64, 1], [0.5, 0.6, 0.78])),
      list({ style: "chips", bg: "dark", color: "auto" }, at([0.5, 0.72, 0.9], [0.5, 0.7, 0.75])),
      price({ bg: "none", color: "auto", accent: "auto", label: "" }, at([0.5, 0.815, 1], [0.5, 0.855, 0.78])),
    ],
  },
];

export function getTemplate(id: string | null | undefined) {
  return TEMPLATES.find((t) => t.id === id) ?? null;
}

/** Modelos para um tipo de loja: os em destaque primeiro, depois os exclusivos, depois os gerais. */
export function templatesFor(store: StoreType): Template[] {
  const ok = TEMPLATES.filter((t) => t.stores === "all" || t.stores.includes(store.id));
  const rank = (t: Template) => {
    const f = store.featured.indexOf(t.id);
    if (f >= 0) return f;
    return t.stores === "all" ? 100 : 50;
  };
  return ok.sort((a, b) => rank(a) - rank(b));
}
