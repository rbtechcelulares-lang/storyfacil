import Konva from "konva";

let probe: Konva.Text | null = null;

export type TextMetrics = { width: number; height: number; lines: { text: string; width: number }[] };

/** Mede um texto exatamente como o Konva vai desenhar. */
export function measure(
  text: string,
  o: { family: string; weight: string; size: number; letterSpacing?: number; lineHeight?: number; width?: number },
): TextMetrics {
  if (!probe) probe = new Konva.Text({ text: "" });
  probe.setAttrs({
    text,
    fontFamily: o.family,
    fontStyle: o.weight,
    fontSize: o.size,
    letterSpacing: o.letterSpacing ?? 0,
    lineHeight: o.lineHeight ?? 1,
    padding: 0,
    width: (o.width ?? "auto") as unknown as number,
    height: "auto" as unknown as number,
    wrap: o.width ? "word" : "none",
  });
  return {
    width: probe.width(),
    height: probe.height(),
    lines: probe.textArr.map((l) => ({ text: l.text, width: l.width })),
  };
}

/** Quebra um texto longo de uma linha em duas, no espaço mais próximo do meio. */
export function autoBreak(text: string, minLen = 11): string {
  if (text.includes("\n") || text.length < minLen) return text;
  const words = text.split(" ");
  if (words.length < 2) return text;
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ").length;
    const b = words.slice(i).join(" ").length;
    if (Math.abs(a - b) < bestDiff) {
      bestDiff = Math.abs(a - b);
      best = i;
    }
  }
  return `${words.slice(0, best).join(" ")}\n${words.slice(best).join(" ")}`;
}
