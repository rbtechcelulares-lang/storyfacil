"use client";

import {
  BadgeCheck,
  BatteryMedium,
  Bell,
  CircleDollarSign,
  Heading1,
  ImagePlus,
  List,
  MessagesSquare,
  MousePointerClick,
  Smile,
  Sparkles,
  Timer,
  Trash2,
  Type,
} from "lucide-react";
import { useRef } from "react";
import { badge, chat, countdown, cta, emoji, headline, image, list, logo, notify, price, ribbon, stock, uid } from "@/lib/elements";
import { fileToDataURL } from "@/lib/image";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { Chip, Section } from "@/components/ui";
import { useDesignContext } from "../useDesign";

const GENERAL_EMOJIS = ["🔥", "⚡", "✨", "💥", "✅", "❤️", "⭐", "🎁", "💸", "🚚", "👇", "👉", "😍", "🤩", "📦", "🛒", "💯", "⏰"];

export function AddPanel() {
  const { store } = useDesignContext();
  const addEl = useEditor((s) => s.addEl);
  const pngs = useAssets((s) => s.pngs);
  const addPng = useAssets((s) => s.addPng);
  const removePng = useAssets((s) => s.removePng);
  const fileRef = useRef<HTMLInputElement>(null);

  const modern = [
    { label: "Notificação", hint: "estilo iPhone", icon: Bell, make: () => notify({}, { x: 0.5, y: 0.3, scale: 0.9 }) },
    { label: "Conversa", hint: "cliente x loja", icon: MessagesSquare, make: () => chat({}, { x: 0.5, y: 0.5, scale: 0.9 }) },
    { label: "Estoque", hint: "barra de urgência", icon: BatteryMedium, make: () => stock({}, { x: 0.5, y: 0.7, scale: 0.9 }) },
    { label: "Contagem", hint: "acaba em…", icon: Timer, make: () => countdown({}, { x: 0.5, y: 0.7, scale: 0.85 }) },
  ];

  const kinds = [
    { label: "Título", icon: Heading1, make: () => headline({ text: "SEU TÍTULO AQUI", size: 100, style: "gradient" }) },
    { label: "Texto", icon: Type, make: () => headline({ text: "Texto de apoio", font: "inter", size: 44, style: "glass" }) },
    { label: "Preço", icon: CircleDollarSign, make: () => price({ style: "glass" }) },
    { label: "Selo", icon: BadgeCheck, make: () => badge({ text: store.phrases.badges[0], shape: "sticker" }) },
    { label: "Faixa", icon: Sparkles, make: () => ribbon({ text: store.phrases.ribbons[0], style: "gradient" }) },
    { label: "Botão", icon: MousePointerClick, make: () => cta({ text: store.phrases.ctas[0], style: "gradient" }) },
    { label: "Lista", icon: List, make: () => list({ style: "glass" }) },
    { label: "Logo", icon: Smile, make: () => logo({ x: 0.5, y: 0.5, scale: 0.6 }) },
  ];

  const onPng = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      const { src, w, h } = await fileToDataURL(f, 1200, "image/png");
      const id = uid();
      await addPng({ id, src, w, h });
      const r = Math.min(600 / w, 600 / h, 1);
      addEl(image(`png:${id}`, w * r, h * r, { x: 0.5, y: 0.45, scale: 1 }));
    }
  };

  return (
    <div className="space-y-6">
      <Section title="Stickers de celular">
        <div className="grid grid-cols-2 gap-2">
          {modern.map((k) => (
            <button
              key={k.label}
              onClick={() => addEl(k.make())}
              className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-orange-50 via-pink-50 to-violet-50 p-3 text-left transition active:scale-95"
            >
              <span className="bg-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
                <k.icon size={20} />
              </span>
              <span>
                <span className="block text-[13px] font-bold text-zinc-800">{k.label}</span>
                <span className="block text-[11px] text-zinc-500">{k.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Elementos">
        <div className="grid grid-cols-4 gap-2">
          {kinds.map((k) => (
            <button
              key={k.label}
              onClick={() => addEl(k.make())}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white py-3 text-[12px] font-semibold text-zinc-700 transition hover:border-pink-300 hover:text-pink-600 active:scale-95"
            >
              <k.icon size={22} />
              {k.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Frases prontas · títulos">
        <div className="flex flex-wrap gap-2">
          {store.phrases.headlines.map((t) => (
            <Chip key={t} onClick={() => addEl(headline({ text: t, size: 100, style: "gradient" }))}>
              {t.replace("\n", " ")}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Selos">
        <div className="flex flex-wrap gap-2">
          {store.phrases.badges.map((t) => (
            <Chip key={t} onClick={() => addEl(badge({ text: t, shape: "sticker" }))}>
              {t.replace("\n", " ")}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Faixas">
        <div className="flex flex-wrap gap-2">
          {store.phrases.ribbons.map((t) => (
            <Chip key={t} onClick={() => addEl(ribbon({ text: t, style: "gradient" }))}>
              {t}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Botões">
        <div className="flex flex-wrap gap-2">
          {store.phrases.ctas.map((t) => (
            <Chip
              key={t}
              onClick={() =>
                addEl(cta({ text: t, style: "gradient", icon: /WHATS/i.test(t) ? "whatsapp" : /BIO|LINK/i.test(t) ? "link" : /ARRASTA/i.test(t) ? "arrow" : "direct" }))
              }
            >
              {t}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Listas">
        <div className="flex flex-wrap gap-2">
          {store.phrases.lists.map((t) => (
            <Chip key={t} onClick={() => addEl(list({ text: t, style: "glass" }))}>
              {t.split("\n").join(" · ")}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Emojis">
        <div className="flex flex-wrap gap-1.5">
          {[...store.emojis, ...GENERAL_EMOJIS.filter((e) => !store.emojis.includes(e))].map((e) => (
            <button key={e} onClick={() => addEl(emoji(e, { x: 0.5, y: 0.4, scale: 0.8 }))} className="h-11 w-11 rounded-xl text-2xl transition hover:bg-zinc-100 active:scale-90">
              {e}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Meus PNGs (iPhones, produtos, adesivos)">
        <input ref={fileRef} type="file" accept="image/png,image/webp,image/*" multiple hidden onChange={(e) => onPng(e.target.files)} />
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-zinc-300 text-[11px] font-semibold text-zinc-500 hover:border-pink-300 hover:text-pink-600"
          >
            <ImagePlus size={22} />
            Enviar PNG
          </button>
          {pngs.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-zinc-200 bg-[conic-gradient(#f4f4f5_25%,#fff_0_50%,#f4f4f5_0_75%,#fff_0)] bg-[length:16px_16px]">
              <button
                className="h-full w-full p-1.5"
                onClick={() => {
                  const r = Math.min(600 / p.w, 600 / p.h, 1);
                  addEl(image(`png:${p.id}`, p.w * r, p.h * r, { x: 0.5, y: 0.45, scale: 1 }));
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className="h-full w-full object-contain" />
              </button>
              <button
                onClick={() => removePng(p.id)}
                className="absolute right-1 top-1 hidden rounded-lg bg-white/90 p-1 text-red-500 shadow group-hover:block"
                aria-label="Remover PNG"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <p className="text-[12px] text-zinc-400">PNG com fundo transparente fica perfeito. Eles ficam salvos neste aparelho.</p>
      </Section>
    </div>
  );
}
