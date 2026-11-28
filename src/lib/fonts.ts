export type FontId =
  | "sora"
  | "grotesk"
  | "unbounded"
  | "inter"
  | "anton"
  | "bebas"
  | "montserrat"
  | "poppins"
  | "playfair"
  | "vibes"
  | "fredoka"
  | "archivo"
  | "oswald";

export type FontDef = {
  family: string;
  /** peso usado nos títulos */
  weight: string;
  label: string;
  /** pesos carregados para o canvas */
  weights: string[];
  /** fator de entrelinha recomendado */
  lineHeight: number;
};

export const FONTS: Record<FontId, FontDef> = {
  sora: { family: "Sora", weight: "800", label: "Sora (moderna)", weights: ["600", "700", "800"], lineHeight: 1.08 },
  grotesk: { family: "Space Grotesk", weight: "700", label: "Space Grotesk (tech)", weights: ["500", "600", "700"], lineHeight: 1.06 },
  unbounded: { family: "Unbounded", weight: "800", label: "Unbounded (futurista)", weights: ["600", "700", "800"], lineHeight: 1.1 },
  inter: { family: "Inter", weight: "800", label: "Inter (iPhone)", weights: ["500", "600", "700", "800"], lineHeight: 1.1 },
  anton: { family: "Anton", weight: "400", label: "Anton (impacto)", weights: ["400"], lineHeight: 1.05 },
  bebas: { family: "Bebas Neue", weight: "400", label: "Bebas (condensada)", weights: ["400"], lineHeight: 1 },
  montserrat: { family: "Montserrat", weight: "900", label: "Montserrat", weights: ["700", "800", "900"], lineHeight: 1.08 },
  poppins: { family: "Poppins", weight: "800", label: "Poppins", weights: ["600", "700", "800"], lineHeight: 1.1 },
  playfair: { family: "Playfair Display", weight: "700", label: "Playfair (elegante)", weights: ["700", "800"], lineHeight: 1.1 },
  vibes: { family: "Great Vibes", weight: "400", label: "Great Vibes (cursiva)", weights: ["400"], lineHeight: 1.15 },
  fredoka: { family: "Fredoka", weight: "700", label: "Fredoka (divertida)", weights: ["600", "700"], lineHeight: 1.08 },
  archivo: { family: "Archivo Black", weight: "400", label: "Archivo Black", weights: ["400"], lineHeight: 1.05 },
  oswald: { family: "Oswald", weight: "700", label: "Oswald", weights: ["600", "700"], lineHeight: 1.1 },
};

/** Fonte de apoio (textos pequenos: parcelas, legendas de preço). */
export const BODY_FONT = { family: "Inter", weight: "700" };
export const BODY_FONT_LIGHT = { family: "Inter", weight: "600" };
/** Fonte "de sistema" para stickers que imitam o iPhone (notificação, chat). */
export const UI_FONT = { family: "Inter", regular: "500", semibold: "600", bold: "700" };

let fontsPromise: Promise<void> | null = null;

/** Garante que as fontes estão carregadas antes de desenhar no canvas. */
export function ensureFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return Promise.resolve();
  if (!fontsPromise) {
    const sample = "AaBbÁÉÍÓÚÇãõê0123456789R$%";
    fontsPromise = Promise.all(
      Object.values(FONTS).flatMap((f) =>
        f.weights.map((w) => document.fonts.load(`${w} 48px "${f.family}"`, sample).catch(() => [])),
      ),
    ).then(() => undefined);
  }
  return fontsPromise;
}
