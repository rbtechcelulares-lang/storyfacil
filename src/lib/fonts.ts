export type FontId =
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
export const BODY_FONT = { family: "Montserrat", weight: "800" };
export const BODY_FONT_LIGHT = { family: "Montserrat", weight: "700" };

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
