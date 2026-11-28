"use client";

import { RotateCcw } from "lucide-react";
import { COMMERCIAL_FIELDS } from "@/lib/stores";
import { useEditor } from "@/store/editor";
import { Button, Input, Label, Section, Toggle } from "@/components/ui";
import { useDesignContext } from "../useDesign";

export function ProductPanel() {
  const { store, product, vars } = useDesignContext();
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
            <div key={f.key} className={f.key === "parcelas" ? "col-span-1" : ""}>
              <Label>{f.label}</Label>
              <Input
                inputMode={f.type === "number" ? "numeric" : "decimal"}
                value={product[f.key] ?? ""}
                placeholder={f.placeholder}
                onChange={(e) => set(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
        <Toggle checked={!!product.semJuros} onChange={(v) => set("semJuros", v ? "1" : "")} label="Parcelas sem juros" />
        {(vars.preco || vars.parcelamento) && (
          <div className="rounded-2xl bg-zinc-50 p-3 text-[13px] text-zinc-600">
            <div className="font-semibold text-zinc-800">Como vai aparecer:</div>
            {vars.de && <div className="line-through">{vars.de}</div>}
            <div className="text-lg font-extrabold text-zinc-900">{vars.preco}</div>
            {vars.parcelamento && <div>{vars.parcelamento}</div>}
            {vars.desconto && <div className="font-semibold text-pink-600">{vars.desconto} de desconto</div>}
          </div>
        )}
      </Section>
    </div>
  );
}
