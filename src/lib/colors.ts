export type Palette = {
  /** cor principal (faixas, etiquetas de preço) */
  primary: string;
  /** segunda cor (selos, botões) */
  secondary: string;
  /** destaque (preço, palavras-chave) */
  accent: string;
  /** neutro escuro (fundos, textos sobre claro) */
  dark: string;
  /** neutro claro (textos sobre escuro) */
  light: string;
};

export type PaletteToken = keyof Palette;
/**
 * Uma cor no design: um token da paleta (troca com a skin), um hex fixo,
 * "auto" (contraste automático com o fundo) ou "none" (sem fundo).
 */
export type ColorRef = PaletteToken | `#${string}` | "auto" | "none";

export const TOKENS: PaletteToken[] = ["primary", "secondary", "accent", "dark", "light"];

export function isToken(c: string): c is PaletteToken {
  return (TOKENS as string[]).includes(c);
}

/**
 * Resolve uma cor. `against` é a cor de fundo usada quando a cor é "auto".
 * Retorna null para "none".
 */
export function resolveColor(c: ColorRef | undefined, p: Palette, against?: string | null): string | null {
  if (!c || c === "auto") return against ? onColor(against, p) : p.light;
  if (c === "none") return null;
  return isToken(c) ? p[c] : c;
}

/** Igual a resolveColor, mas nunca nulo. */
export function solid(c: ColorRef | undefined, p: Palette, against?: string | null): string {
  return resolveColor(c, p, against) ?? p.light;
}

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Melhor cor de texto (clara/escura da paleta) para ficar legível sobre `bg`. */
export function onColor(bg: string, p: Palette): string {
  return contrast(bg, p.light) >= contrast(bg, p.dark) ? p.light : p.dark;
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hexToHsl(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function withAlpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function shade(hex: string, amount: number): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, s, Math.max(0, Math.min(1, l + amount)));
}

/**
 * Extrai uma paleta da logo (cores dominantes, ignorando fundo transparente
 * e quase-branco). Roda no navegador.
 */
export async function extractPaletteFromImage(src: string): Promise<Palette | null> {
  const img = await loadImage(src);
  const size = 72;
  const canvas = document.createElement("canvas");
  const ratio = Math.min(size / img.width, size / img.height, 1);
  canvas.width = Math.max(1, Math.round(img.width * ratio));
  canvas.height = Math.max(1, Math.round(img.height * ratio));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  type Bucket = { r: number; g: number; b: number; n: number };
  const buckets = new Map<number, Bucket>();
  let darkest: [number, number, number] | null = null;
  let darkestL = 1;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 140) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const [, s, l] = rgbToHsl(r, g, b);
    if (l > 0.93) continue; // fundo branco
    if (l < darkestL) {
      darkestL = l;
      darkest = [r, g, b];
    }
    if (l < 0.08 && s < 0.2) continue; // preto puro vai como "dark"
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bk = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bk.r += r;
    bk.g += g;
    bk.b += b;
    bk.n += 1;
    buckets.set(key, bk);
  }

  const colors = [...buckets.values()]
    .map((b) => {
      const r = b.r / b.n;
      const g = b.g / b.n;
      const bl = b.b / b.n;
      const [, s] = rgbToHsl(r, g, bl);
      return { hex: rgbToHex(r, g, bl), score: b.n * (0.35 + s), s };
    })
    .sort((a, b) => b.score - a.score);

  const distinct: string[] = [];
  for (const c of colors) {
    if (distinct.every((d) => colorDistance(d, c.hex) > 70)) distinct.push(c.hex);
    if (distinct.length >= 4) break;
  }

  const dark = darkest && darkestL < 0.25 ? rgbToHex(...darkest) : "#111111";
  if (distinct.length === 0) {
    // logo monocromática escura
    return { primary: dark, secondary: shade(dark, 0.25), accent: "#FFD23F", dark: "#0B0B0F", light: "#FFFFFF" };
  }
  const primary = distinct[0];
  const [ph, ps, pl] = hexToHsl(primary);
  const secondary = distinct[1] ?? hslToHex(ph + 28, Math.min(1, ps + 0.05), pl < 0.5 ? pl + 0.18 : pl - 0.22);
  const accent =
    distinct[2] ??
    (luminance(primary) < 0.35 ? hslToHex(ph + 180, 0.9, 0.6) : hslToHex(ph, Math.min(1, ps), Math.max(0.12, pl - 0.35)));
  return {
    primary,
    secondary,
    accent,
    dark: luminance(dark) < 0.08 ? dark : "#111111",
    light: "#FFFFFF",
  };
}

function colorDistance(a: string, b: string) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
