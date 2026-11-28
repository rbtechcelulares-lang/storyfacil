import type { ColorRef } from "./colors";
import type { FontId } from "./fonts";

/** "display" = fonte de título da skin ativa */
export type FontRef = FontId | "display";

export type FormatId = "story" | "post" | "square";

export const FORMATS: Record<FormatId, { w: number; h: number; label: string; short: string }> = {
  story: { w: 1080, h: 1920, label: "Story 9:16", short: "Story" },
  post: { w: 1080, h: 1350, label: "Post 4:5", short: "Post" },
  square: { w: 1080, h: 1080, label: "Quadrado 1:1", short: "1:1" },
};

/** posição normalizada [x, y, escala] — x/y = centro do elemento (0..1) */
export type Pos = [number, number, number];
export type SlotPos = { story: Pos; post?: Pos; square?: Pos };

export type ElKind = "headline" | "price" | "badge" | "ribbon" | "cta" | "list" | "emoji" | "image" | "logo";

type Base = {
  id: string;
  kind: ElKind;
  /** centro normalizado 0..1 */
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity?: number;
  /** posições do modelo por formato (enquanto o usuário não mover) */
  slot?: SlotPos;
  moved?: boolean;
  /** campos ligados aos dados do produto: campo -> texto com {variaveis} */
  bind?: Record<string, string>;
  /** veio da skin (decoração) — é trocado quando a skin muda */
  fromSkin?: boolean;
  /** "season": mostra o selo da data comemorativa ativa */
  role?: "season";
  locked?: boolean;
};

export type HeadlineStyle = "plain" | "box" | "outline" | "highlight" | "shadow";
export type HeadlineEl = Base & {
  kind: "headline";
  text: string;
  font: FontRef;
  size: number;
  style: HeadlineStyle;
  color: ColorRef;
  bg: ColorRef;
  align: "left" | "center" | "right";
  uppercase?: boolean;
  letterSpacing?: number;
};

export type PriceStyle = "stack" | "tag" | "pill" | "circle";
export type PriceEl = Base & {
  kind: "price";
  label: string;
  oldPrice: string;
  price: string;
  installments: string;
  style: PriceStyle;
  bg: ColorRef;
  color: ColorRef;
  accent: ColorRef;
  font: FontRef;
};

export type BadgeShape = "burst" | "circle" | "rounded" | "seal";
export type BadgeEl = Base & {
  kind: "badge";
  text: string;
  shape: BadgeShape;
  bg: ColorRef;
  color: ColorRef;
  font: FontRef;
};

export type RibbonStyle = "band" | "tape";
export type RibbonEl = Base & {
  kind: "ribbon";
  text: string;
  style: RibbonStyle;
  bg: ColorRef;
  color: ColorRef;
  font: FontRef;
};

export type CtaIcon = "whatsapp" | "direct" | "arrow" | "link" | "cart" | "none";
export type CtaEl = Base & {
  kind: "cta";
  text: string;
  icon: CtaIcon;
  style: "pill" | "outline" | "glass";
  bg: ColorRef;
  color: ColorRef;
  font: FontRef;
};

export type ListEl = Base & {
  kind: "list";
  /** um item por linha */
  text: string;
  style: "checks" | "chips" | "bullets";
  bg: ColorRef;
  color: ColorRef;
  accent: ColorRef;
  font: FontRef;
  align: "left" | "center";
};

export type EmojiEl = Base & { kind: "emoji"; char: string };
export type ImageEl = Base & { kind: "image"; src: string; w: number; h: number };
export type LogoEl = Base & { kind: "logo"; plate?: boolean };

export type El = HeadlineEl | PriceEl | BadgeEl | RibbonEl | CtaEl | ListEl | EmojiEl | ImageEl | LogoEl;

export type PhotoLayout = "cover" | "card" | "split" | "arch";

export type BgStyle = "solid" | "gradient" | "dark" | "light";

/** retângulo normalizado [x0, y0, x1, y1] */
export type Rect = [number, number, number, number];

export type Design = {
  format: FormatId;
  templateId: string | null;
  skinId: string;
  paletteIndex: number;
  /** usar as cores da logo em vez da gama da skin */
  useBrandPalette: boolean;
  layout: PhotoLayout;
  /** quadro da foto por formato (sobrepõe o padrão do layout) */
  frame?: Partial<Record<FormatId, Rect>>;
  bg: BgStyle;
  /** escurecer a foto para dar leitura ao texto */
  shade: number;
  photo: {
    /** chave no IndexedDB (ou dataURL temporária) */
    src: string | null;
    zoom: number;
    /** deslocamento normalizado em relação ao quadro */
    dx: number;
    dy: number;
  };
  watermark: boolean;
  elements: El[];
};

export type StoreTypeId = "roupas" | "oculos" | "celulares" | "assistencia" | "iphone" | "xiaomi" | "perfumes";

export type ProductData = Record<string, string>;
