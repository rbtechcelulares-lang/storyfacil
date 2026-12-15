/** Gerador de Artes — tipos e constantes usados no navegador e no servidor. */

export type ArtFormat = "story" | "post" | "square";

export const ART_SIZES: Record<ArtFormat, { w: number; h: number; label: string }> = {
  story: { w: 1080, h: 1920, label: "Story 9:16" },
  post: { w: 1080, h: 1350, label: "Post 4:5" },
  square: { w: 1080, h: 1080, label: "Quadrado 1:1" },
};

/** Fontes que o Claude pode usar (os arquivos ficam em /public/art-fonts e são embutidos na arte). */
export const ART_FONTS: Record<string, Record<number, string>> = {
  Anton: { 400: "/art-fonts/anton-400.woff2" },
  "Bebas Neue": { 400: "/art-fonts/bebas-neue-400.woff2" },
  Montserrat: { 800: "/art-fonts/montserrat-800.woff2", 900: "/art-fonts/montserrat-900.woff2" },
  Poppins: { 700: "/art-fonts/poppins-700.woff2", 800: "/art-fonts/poppins-800.woff2" },
  "Playfair Display": { 700: "/art-fonts/playfair-display-700.woff2" },
  "Great Vibes": { 400: "/art-fonts/great-vibes-400.woff2" },
  Sora: { 700: "/art-fonts/sora-700.woff2", 800: "/art-fonts/sora-800.woff2" },
  Inter: { 500: "/art-fonts/inter-500.woff2", 700: "/art-fonts/inter-700.woff2", 800: "/art-fonts/inter-800.woff2" },
  Unbounded: { 800: "/art-fonts/unbounded-800.woff2" },
  "Space Grotesk": { 700: "/art-fonts/space-grotesk-700.woff2" },
  "Archivo Black": { 400: "/art-fonts/archivo-black-400.woff2" },
  Oswald: { 700: "/art-fonts/oswald-700.woff2" },
  Fredoka: { 700: "/art-fonts/fredoka-700.woff2" },
};

export type ArtRequest = {
  prompt: string;
  format: ArtFormat;
  /** SVG atual (quando é um ajuste) */
  currentSvg?: string;
  /** miniaturas das fotos anexadas (data URL JPEG) — a IA vê, e usa {{FOTO1}}..{{FOTO6}} */
  photos?: string[];
  hasLogo?: boolean;
  /** contexto da loja */
  store?: { type?: string; context?: string; name?: string; instagram?: string; whatsapp?: string; city?: string };
  brand?: { primary: string; secondary: string; accent: string } | null;
  /** data de hoje (dd/mm/aaaa), para a IA saber a época do ano */
  today?: string;
  /** produto que está no editor (só é usado se o pedido falar de produto/oferta) */
  product?: Record<string, string>;
};

/** Descobre o formato pelo texto do pedido ("post", "story", "quadrado"). */
export function detectFormat(text: string): ArtFormat | null {
  const t = text.toLowerCase();
  if (/\bstor(y|ies|ie|is)\b|\bstori/.test(t)) return "story";
  if (/quadrad|1:1|1x1/.test(t)) return "square";
  if (/\bpost\b|\bposts\b|\bpos\b|\bfeed\b|\bpostagem|\bpublica[çc][aã]o/.test(t)) return "post";
  return null;
}

/** Marcador enviado no fim do stream quando algo deu errado */
export const ART_ERROR_MARK = "\n<<<ERRO>>>";

/** Extrai o <svg>…</svg> completo de uma resposta. */
export function extractSvg(text: string): string | null {
  const start = text.indexOf("<svg");
  const end = text.lastIndexOf("</svg>");
  if (start < 0 || end < start) return null;
  return text.slice(start, end + 6);
}
