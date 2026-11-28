"use client";

import { Loader2, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button, IconButton, TextArea } from "@/components/ui";
import { applyPlan, buildRequest, photoThumb, requestPlan } from "./ai-compose";
import { useDesignContext } from "./useDesign";

/** "Gerar com IA": o lojista descreve a oferta e a IA monta a arte. */
export function AiComposeSheet({ onClose, onDone }: { onClose: () => void; onDone: (msg: string) => void }) {
  const { store, skin } = useDesignContext();
  const [text, setText] = useState("");
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState("");

  const s = store.sample;
  const example = [
    `${s[store.titleKey]} ${s[store.subKey] ?? ""}`.trim(),
    s[store.detailKeys[0]],
    s.precoAntigo ? `de ${s.precoAntigo} por ${s.preco}` : `por ${s.preco}`,
    s.parcelas ? `em ${s.parcelas}x${s.semJuros ? " sem juros" : ""}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const run = async () => {
    setError("");
    try {
      setStep("Entendendo a oferta…");
      const req = buildRequest(store, text, skin.id !== "padrao" ? skin.name : undefined);
      req.image = await photoThumb();
      const plan = await requestPlan(req, store);
      setStep("Organizando os stickers…");
      applyPlan(plan, store);
      onDone(plan.provider === "modelo pronto" ? "Arte montada (IA indisponível agora, usei as regras prontas)." : "Arte gerada com IA ✨ Não gostou? Gere de novo ou toque em desfazer.");
      onClose();
    } catch (e) {
      setError((e as Error).message || "Não deu certo agora, tente de novo.");
    } finally {
      setStep(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-6" onClick={step ? undefined : onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <span className="bg-brand flex h-8 w-8 items-center justify-center rounded-xl text-white">
              <Sparkles size={17} />
            </span>
            Gerar com IA
          </h2>
          <IconButton label="Fechar" onClick={onClose} disabled={!!step}>
            <X size={20} />
          </IconButton>
        </div>
        <p className="text-[13px] text-zinc-500">
          Conte o que você está vendendo. A IA preenche os dados, escolhe o melhor modelo, escreve os stickers e organiza tudo na arte.
        </p>
        <TextArea
          className="mt-4"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Ex: ${example}`}
          disabled={!!step}
          autoFocus
        />
        <p className="mt-1.5 text-[12px] text-zinc-400">Deixe em branco para usar os dados da aba Produto.</p>
        {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-[13px] text-red-600">{error}</p>}
        <Button className="mt-4 w-full" size="lg" onClick={run} disabled={!!step}>
          {step ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          {step ?? "Gerar arte"}
        </Button>
      </div>
    </div>
  );
}
