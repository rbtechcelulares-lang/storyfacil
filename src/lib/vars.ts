import { computeInstallment, type InstallmentSettings } from "./installments";
import { formatMoney, parseMoney } from "./money";
import type { Skin } from "./skins";
import type { StoreType } from "./stores";
import type { El, FontRef, ProductData } from "./types";
import { FONTS, type FontId } from "./fonts";

export type StoreInfo = {
  storeName?: string;
  instagram?: string;
  whatsapp?: string;
  city?: string;
  /** configuração de juros/parcelamento (Configurações) */
  pay?: InstallmentSettings;
};

export function resolveVars(store: StoreType, product: ProductData, info: StoreInfo, skin: Skin): Record<string, string> {
  const v: Record<string, string> = { ...product };
  const price = parseMoney(product.preco);
  const old = parseMoney(product.precoAntigo);
  const n = parseInt(product.parcelas || "", 10);
  v.titulo = product[store.titleKey] ?? "";
  v.sub = product[store.subKey] ?? "";
  v.detalhes = store.detailKeys
    .map((k) => product[k])
    .filter(Boolean)
    .join("\n");
  v.preco = formatMoney(price);
  v.precoAntigo = old && (!price || old > price) ? formatMoney(old) : "";
  v.de = v.precoAntigo ? `DE ${v.precoAntigo}` : "";
  const inst = price
    ? computeInstallment(price, n, info.pay, { noInterest: !!product.semJuros, manual: parseMoney(product.valorParcela) })
    : null;
  const parcela = inst ? formatMoney(inst.value, { cents: "always" }) : "";
  v.valorParcela = parcela;
  v.parcelamento = inst ? `ou ${n}x de ${parcela}${inst.interest ? "" : " sem juros"}` : "";
  v.parcelasCurto = inst ? `${n}x de ${parcela}` : "";
  v.totalPrazo = inst ? formatMoney(inst.total, { cents: "always" }) : "";
  v.desconto = price && old && old > price ? `-${Math.round((1 - price / old) * 100)}%` : "";
  v.loja = info.storeName ?? "";
  v.instagram = info.instagram ? `@${info.instagram.replace(/^@/, "")}` : "";
  v.whatsapp = info.whatsapp ?? "";
  v.cidade = info.city ?? "";
  v.data = skin.id === "padrao" ? "" : skin.seal;
  v.descontoOff = v.desconto ? `${v.desconto}\nOFF` : "OFERTA\nEXCLUSIVA";
  v.jurosTxt = inst && !inst.interest ? "SEM JUROS" : "NO CARTÃO";
  return v;
}

/** Troca {variavel} pelos valores; remove linhas que ficaram vazias. */
export function interp(tpl: string, vars: Record<string, string>): string {
  const out = tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
  return out
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0)
    .join("\n");
}

/** Elemento com os textos já resolvidos (variáveis do produto + selo da data). */
export function displayEl<T extends El>(el: T, vars: Record<string, string>, skin: Skin): T {
  let out = el;
  if (el.bind) {
    const patch: Record<string, string> = {};
    for (const [field, tpl] of Object.entries(el.bind)) patch[field] = interp(tpl, vars);
    out = { ...out, ...patch };
  }
  if (el.role === "season" && skin.id !== "padrao" && "text" in out) {
    out = { ...out, text: skin.seal };
  }
  return out;
}

export function resolveFont(f: FontRef, skin: Skin): FontId {
  return f === "display" ? skin.font : f;
}

export function fontOf(f: FontRef, skin: Skin) {
  return FONTS[resolveFont(f, skin)];
}
