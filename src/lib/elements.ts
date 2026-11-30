import type {
  BadgeEl,
  ChatEl,
  CountdownEl,
  NotifyEl,
  PollEl,
  QuestionEl,
  StockEl,
  CtaEl,
  El,
  EmojiEl,
  FormatId,
  HeadlineEl,
  ImageEl,
  ListEl,
  LogoEl,
  Pos,
  PriceEl,
  RibbonEl,
  SlotPos,
} from "./types";

export const uid = () => Math.random().toString(36).slice(2, 10);

type Placement = { x: number; y: number; scale: number; rotation?: number; slot?: SlotPos };

/** Posição para um formato a partir do slot do modelo. */
export function slotFor(slot: SlotPos, format: FormatId): Pos {
  if (format === "story") return slot.story;
  if (format === "post") return slot.post ?? derivePost(slot.story);
  return slot.square ?? deriveSquare(slot.post ?? derivePost(slot.story));
}

function derivePost([x, y, s]: Pos): Pos {
  const ny = 0.06 + ((y - 0.12) / 0.76) * 0.88;
  return [x, clamp(ny, 0.05, 0.95), s * 0.82];
}

function deriveSquare([x, y, s]: Pos): Pos {
  return [x, clamp(0.5 + (y - 0.5) * 1.02, 0.05, 0.95), s * 0.82];
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Cria posição a partir de [story] e [post] opcionais. */
export function at(story: Pos, post?: Pos, square?: Pos, rotation = 0): Placement {
  return { x: story[0], y: story[1], scale: story[2], rotation, slot: { story, post, square } };
}

const center: Placement = { x: 0.5, y: 0.5, scale: 1 };

/** Se o texto tiver {variaveis}, liga o campo aos dados do produto. */
function binds(fields: Record<string, string | undefined>): Record<string, string> | undefined {
  const b: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) if (v && v.includes("{")) b[k] = v;
  return Object.keys(b).length ? b : undefined;
}

export function headline(p: Partial<HeadlineEl> = {}, pl: Placement = center): HeadlineEl {
  const el: HeadlineEl = {
    id: uid(),
    kind: "headline",
    text: "SEU TÍTULO",
    font: "display",
    size: 110,
    style: "plain",
    color: "light",
    bg: "primary",
    align: "center",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ text: el.text });
  return el;
}

export function price(p: Partial<PriceEl> = {}, pl: Placement = center): PriceEl {
  const el: PriceEl = {
    id: uid(),
    kind: "price",
    label: "POR APENAS",
    oldPrice: "{de}",
    price: "{preco}",
    installments: "{parcelamento}",
    style: "stack",
    bg: "light",
    color: "auto",
    accent: "primary",
    font: "display",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ label: el.label, oldPrice: el.oldPrice, price: el.price, installments: el.installments });
  return el;
}

export function badge(p: Partial<BadgeEl> = {}, pl: Placement = center): BadgeEl {
  const el: BadgeEl = {
    id: uid(),
    kind: "badge",
    text: "OFERTA\nEXCLUSIVA",
    shape: "burst",
    bg: "accent",
    color: "auto",
    font: "display",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ text: el.text });
  return el;
}

export function ribbon(p: Partial<RibbonEl> = {}, pl: Placement = center): RibbonEl {
  const el: RibbonEl = {
    id: uid(),
    kind: "ribbon",
    text: "OFERTA RELÂMPAGO",
    style: "tape",
    bg: "primary",
    color: "auto",
    font: "display",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ text: el.text });
  return el;
}

export function cta(p: Partial<CtaEl> = {}, pl: Placement = center): CtaEl {
  const el: CtaEl = {
    id: uid(),
    kind: "cta",
    text: "CHAMA NO DIRECT",
    icon: "direct",
    style: "pill",
    bg: "primary",
    color: "auto",
    font: "montserrat",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ text: el.text });
  return el;
}

export function list(p: Partial<ListEl> = {}, pl: Placement = center): ListEl {
  const el: ListEl = {
    id: uid(),
    kind: "list",
    text: "{detalhes}",
    style: "checks",
    bg: "none",
    color: "light",
    accent: "accent",
    font: "montserrat",
    align: "center",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ text: el.text });
  return el;
}

export function emoji(char: string, pl: Placement = center, p: Partial<EmojiEl> = {}): EmojiEl {
  return { id: uid(), kind: "emoji", char, rotation: 0, ...pl, ...p };
}

export function image(src: string, w: number, h: number, pl: Placement = center): ImageEl {
  return { id: uid(), kind: "image", src, w, h, rotation: 0, ...pl };
}

export function logo(pl: Placement = center, p: Partial<LogoEl> = {}): LogoEl {
  return { id: uid(), kind: "logo", rotation: 0, ...pl, ...p };
}

export function notify(p: Partial<NotifyEl> = {}, pl: Placement = center): NotifyEl {
  const el: NotifyEl = {
    id: uid(),
    kind: "notify",
    app: "{loja}",
    title: "{titulo} chegou 🔥",
    text: "Por {preco} {parcelamento}. Toque para garantir o seu.",
    time: "agora",
    theme: "light",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ app: el.app, title: el.title, text: el.text });
  return el;
}

export function chat(p: Partial<ChatEl> = {}, pl: Placement = center): ChatEl {
  const el: ChatEl = {
    id: uid(),
    kind: "chat",
    ask: "Ainda tem o {titulo}? 😍",
    reply: "Tem sim! Por {preco} 🔥",
    accent: "primary",
    rotation: 0,
    ...pl,
    ...p,
  };
  el.bind = binds({ ask: el.ask, reply: el.reply });
  return el;
}

export function stock(p: Partial<StockEl> = {}, pl: Placement = center): StockEl {
  return { id: uid(), kind: "stock", text: "Últimas unidades", percent: 86, theme: "glass", accent: "primary", rotation: 0, ...pl, ...p };
}

export function countdown(p: Partial<CountdownEl> = {}, pl: Placement = center): CountdownEl {
  return { id: uid(), kind: "countdown", label: "A OFERTA ACABA EM", time: "23:59:59", theme: "light", accent: "primary", rotation: 0, ...pl, ...p };
}

export function poll(p: Partial<PollEl> = {}, pl: Placement = center): PollEl {
  const el: PollEl = { id: uid(), kind: "poll", question: "Qual você prefere?", a: "Opção 1", b: "Opção 2", rotation: 0, ...pl, ...p };
  el.bind = binds({ question: el.question, a: el.a, b: el.b });
  return el;
}

export function question(p: Partial<QuestionEl> = {}, pl: Placement = center): QuestionEl {
  const el: QuestionEl = { id: uid(), kind: "question", title: "Me pergunte algo", placeholder: "Digite algo...", rotation: 0, ...pl, ...p };
  el.bind = binds({ title: el.title });
  return el;
}

/** Rótulo amigável de cada tipo de elemento. */
export const KIND_LABEL: Record<El["kind"], string> = {
  headline: "Título",
  price: "Preço",
  badge: "Selo",
  ribbon: "Faixa",
  cta: "Botão",
  list: "Lista",
  emoji: "Emoji",
  image: "PNG",
  logo: "Logo",
  notify: "Notificação",
  chat: "Conversa",
  stock: "Estoque",
  countdown: "Contagem",
  poll: "Enquete",
  question: "Caixinha",
};
