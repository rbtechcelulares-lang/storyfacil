/** "3.999,90" | "3999" | "R$ 3.999" | "3999.90" -> número */
export function parseMoney(input: string | undefined | null): number | null {
  if (!input) return null;
  let s = String(input).replace(/[^\d.,]/g, "");
  if (!s) return null;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+\.\d{1,2}$/.test(s)) {
    // 3999.90 -> decimal
  } else {
    s = s.replace(/\./g, "");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** 3999 -> "R$ 3.999" ; 3999.9 -> "R$ 3.999,90" */
export function formatMoney(n: number | null, opts: { cents?: "auto" | "always" } = {}): string {
  if (n === null) return "";
  const always = opts.cents === "always";
  const hasCents = Math.round(n * 100) % 100 !== 0;
  const str = n.toLocaleString("pt-BR", {
    minimumFractionDigits: always || hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `R$ ${str}`;
}

/** Divide "R$ 3.999,90" em partes para o preço estilo varejo. */
export function splitPrice(text: string): { prefix: string; int: string; cents: string } | null {
  const m = text.trim().match(/^(R\$|US\$|\$|€)\s*([\d.]+)(,\d{1,2})?$/i);
  if (!m) return null;
  return { prefix: m[1], int: m[2], cents: m[3] ?? "" };
}
