import { hexToRgb, rgbToHex, shade, type Palette } from "./colors";
import type { Skin } from "./skins";
import type { StoreType } from "./stores";
import type { BgStyle, Design } from "./types";

export function palettesFor(skin: Skin, store: StoreType) {
  if (skin.id === "padrao") return [{ name: "Da sua loja", colors: store.palette }, ...skin.palettes];
  return skin.palettes;
}

export function activePalette(design: Pick<Design, "useBrandPalette" | "paletteIndex">, skin: Skin, store: StoreType, brand: Palette | null): Palette {
  if (design.useBrandPalette && brand) return brand;
  const list = palettesFor(skin, store);
  return (list[design.paletteIndex] ?? list[0]).colors;
}

export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Cores do fundo [início, fim] e a cor "média" usada para contraste. */
export function backgroundColors(bg: BgStyle, p: Palette): { from: string; to: string; base: string } {
  switch (bg) {
    case "gradient":
      return { from: p.primary, to: p.secondary, base: mix(p.primary, p.secondary, 0.5) };
    case "solid":
      return { from: p.primary, to: shade(p.primary, -0.08), base: p.primary };
    case "light": {
      const c = mix(p.light, p.primary, 0.08);
      return { from: c, to: mix(p.light, p.primary, 0.16), base: c };
    }
    case "dark":
    default:
      return { from: mix(p.dark, p.primary, 0.18), to: p.dark, base: p.dark };
  }
}
