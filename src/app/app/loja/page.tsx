"use client";

import clsx from "clsx";
import { ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui";
import { STORE_LIST } from "@/lib/stores";
import type { StoreTypeId } from "@/lib/types";
import { useEditor } from "@/store/editor";
import { useSettings } from "@/store/settings";

export default function StorePickerPage() {
  const router = useRouter();
  const current = useSettings((s) => s.storeType);
  const set = useSettings((s) => s.set);
  const [choice, setChoice] = useState<StoreTypeId | null>(current);

  const confirm = () => {
    if (!choice) return;
    const changed = choice !== current;
    set({ storeType: choice });
    if (changed) useEditor.getState().clear();
    router.push("/app");
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-28 pt-6">
      <Logo size={34} />
      <h1 className="mt-8 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl">
        Qual é o tipo da <span className="text-brand">sua loja</span>?
      </h1>
      <p className="mt-2 text-zinc-500">
        O painel se adapta: campos do produto, modelos prontos, frases, selos e hashtags certos para o seu nicho. Dá para trocar depois em Configurações.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {STORE_LIST.map((s) => (
          <button
            key={s.id}
            onClick={() => setChoice(s.id)}
            className={clsx(
              "group relative flex items-center gap-4 rounded-2xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg",
              choice === s.id ? "ring-brand border-transparent" : "border-zinc-200",
            )}
          >
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
              style={{ background: `linear-gradient(135deg, ${s.palette.primary}22, ${s.palette.accent}44)` }}
            >
              {s.emoji}
            </span>
            <span className="min-w-0">
              <span className="block text-[16px] font-extrabold text-zinc-900">{s.name}</span>
              <span className="block text-[13px] text-zinc-500">{s.tagline}</span>
            </span>
            {choice === s.id && (
              <span className="bg-brand absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-white">
                <Check size={14} />
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/90 p-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <Button size="lg" className="w-full" disabled={!choice} onClick={confirm}>
            Continuar <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
