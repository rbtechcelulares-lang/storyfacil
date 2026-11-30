"use client";

import Link from "next/link";
import { Percent, RotateCcw } from "lucide-react";
import { computeInstallment } from "@/lib/installments";
import { formatMoney, parseMoney } from "@/lib/money";
import { COMMERCIAL_FIELDS } from "@/lib/stores";
import { useEditor } from "@/store/editor";
import { Button, Input, Label, Section, Toggle } from "@/components/ui";
import { useDesignContext } from "../useDesign";

export function ProductPanel() {
  const { store, product, vars, settings } = useDesignContext();
  const pay = settings.installments;
  const payLabel =
    pay.mode === "sem"
      ? "sem juros"
      : pay.mode === "mensal"
        ? `${String(pay.monthlyRate).replace(".", ",")}% ao mês${pay.freeUpTo > 1 ? ` (sem juros até ${pay.freeUpTo}x)` : ""}`
        : `tabela da maquininha${pay.freeUpTo > 1 ? ` (sem juros até ${pay.freeUpTo}x)` : ""}`;
  // valor calculado (sem o valor manual) para mostrar como sugestão
  const price = parseMoney(product.preco);
  const n = parseInt(product.parcelas || "", 10);
  const auto = price ? computeInstallment(price, n, pay, { noInterest: !!product.semJuros }) : null;
  const autoParcela = auto ? formatMoney(auto.value, { cents: "always" }) : "";
  const setProduct = useEditor((s) => s.setProduct);
  const resetProduct = useEditor((s) => s.resetProduct);
  const set = (k: string, v: string) => setProduct(store.id, k, v);

  return (
    <div className="space-y-6">
      <p className="text-[13px] text-zinc-500">
        Preencha uma vez: títulos, preços e a legenda da IA usam esses dados automaticamente.
      </p>
      <Section
        title={`${store.emoji} ${store.name}`}
        action={
          <Button size="sm" variant="ghost" onClick={() => resetProduct(store.id)}>
            <RotateCcw size={14} /> Exemplo
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {store.fields.map((f) => (
            <div key={f.key}>
              <Label>{f.label}</Label>
              <Input value={product[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Preço e parcelamento">
        <div className="grid grid-cols-2 gap-3">
          {COMMERCIAL_FIELDS.filter((f) => f.type !== "toggle").map((f) => (
            <div key={f.key}>
              <Label hint={f.key === "valorParcela" ? "opcional" : undefined}>{f.label}</Label>
              <Input
                inputMode={f.type === "number" ? "numeric" : "decimal"}
                value={product[f.key] ?? ""}
                placeholder={f.key === "valorParcela" ? (autoParcela ? `auto: ${autoParcela}` : "Ex: 299,90") : f.placeholder}
                onChange={(e) => set(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
        <Toggle
          checked={!!product.semJuros}
          onChange={(v) => set("semJuros", v ? "1" : "")}
          label="Sem juros neste produto"
          hint={`Juros da loja: ${payLabel}. Altere em Configurações.`}
        />
        <Link href="/app/configuracoes#parcelamento" className="inline-flex items-center gap-1 text-[13px] font-semibold text-pink-600">
          <Percent size={14} /> Ajustar juros e taxa da maquininha
        </Link>
        {(vars.preco || vars.parcelamento) && (
          <div className="rounded-2xl bg-zinc-50 p-3 text-[13px] text-zinc-600">
            <div className="font-semibold text-zinc-800">Como vai aparecer:</div>
            {vars.de && <div className="line-through">{vars.de}</div>}
            <div className="text-lg font-extrabold text-zinc-900">{vars.preco}</div>
            {vars.parcelamento && <div>{vars.parcelamento}</div>}
            {vars.totalPrazo && vars.totalPrazo !== formatMoney(parseMoney(product.preco), { cents: "always" }) && (
              <div className="text-zinc-500">total a prazo: {vars.totalPrazo}</div>
            )}
            {vars.desconto && <div className="font-semibold text-pink-600">{vars.desconto} de desconto</div>}
          </div>
        )}
      </Section>
    </div>
  );
}
