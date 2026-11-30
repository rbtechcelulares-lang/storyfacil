/** Parcelamento: sem juros, juros ao mês (tabela Price) ou tabela da maquininha. */

export type InstallmentMode = "sem" | "mensal" | "tabela";

export type InstallmentSettings = {
  mode: InstallmentMode;
  /** juros ao mês em % (modo "mensal"), ex.: 2.99 */
  monthlyRate: number;
  /** acréscimo total em % por número de parcelas (modo "tabela"); índice = nº de parcelas */
  table: number[];
  /** parcelas sem juros até esse número (nos modos com juros) */
  freeUpTo: number;
};

/** Taxas comuns de maquininha (acréscimo total repassado ao cliente), de 2x a 12x. */
export const DEFAULT_TABLE = [0, 0, 4.6, 5.8, 7.0, 8.2, 9.4, 10.6, 11.8, 13.0, 14.2, 15.4, 16.6];

export const DEFAULT_INSTALLMENTS: InstallmentSettings = {
  mode: "sem",
  monthlyRate: 2.99,
  table: DEFAULT_TABLE,
  freeUpTo: 1,
};

export type InstallmentResult = {
  /** valor de cada parcela */
  value: number;
  /** total a prazo */
  total: number;
  /** true quando há juros/acréscimo */
  interest: boolean;
};

/**
 * Calcula a parcela.
 * `noInterest` força sem juros (ex.: produto marcado como "sem juros").
 * `manual` usa o valor digitado pelo lojista.
 */
export function computeInstallment(
  price: number,
  n: number,
  cfg: InstallmentSettings = DEFAULT_INSTALLMENTS,
  opts: { noInterest?: boolean; manual?: number | null } = {},
): InstallmentResult | null {
  if (!price || !n || n < 2) return null;
  if (opts.manual && opts.manual > 0) {
    const total = opts.manual * n;
    return { value: opts.manual, total, interest: total > price + 0.009 };
  }
  const free = opts.noInterest || cfg.mode === "sem" || n <= (cfg.freeUpTo || 1);
  if (free) return { value: price / n, total: price, interest: false };
  if (cfg.mode === "mensal") {
    const i = Math.max(0, cfg.monthlyRate) / 100;
    if (i === 0) return { value: price / n, total: price, interest: false };
    const value = (price * i) / (1 - Math.pow(1 + i, -n));
    return { value, total: value * n, interest: true };
  }
  const pct = Math.max(0, cfg.table[n] ?? 0);
  const total = price * (1 + pct / 100);
  return { value: total / n, total, interest: pct > 0 };
}
