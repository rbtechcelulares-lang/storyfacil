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
import { useRef, useState } from "react";
import { interp } from "@/lib/vars";
import { badge, chat, countdown, cta, emoji, headline, image, list, logo, notify, price, ribbon, stock, uid } from "@/lib/elements";
import { fileToDataURL } from "@/lib/image";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { Chip, Section } from "@/components/ui";
import { useDesignContext } from "../useDesign";

type PresetTab = "selos" | "faixas" | "titulos" | "botoes" | "pagamento" | "listas" | "conversas" | "notificacoes";
const PRESET_TABS: { id: PresetTab; label: string }[] = [
  { id: "selos", label: "Selos" },
  { id: "faixas", label: "Faixas" },
  { id: "titulos", label: "Títulos" },
  { id: "botoes", label: "Botões" },
  { id: "pagamento", label: "Pagamento" },
  { id: "listas", label: "Listas" },
  { id: "conversas", label: "Conversas" },
  { id: "notificacoes", label: "Notificações" },
];

const GENERAL_EMOJIS = ["🔥", "⚡", "✨", "💥", "✅", "❤️", "⭐", "🎁", "💸", "🚚", "👇", "👉", "😍", "🤩", "📦", "🛒", "💯", "⏰"];

export function AddPanel() {
  const { store, vars } = useDesignContext();
  const ph = store.phrases;
  const [presetTab, setPresetTab] = useState<PresetTab>("selos");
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

      <div className="rounded-2xl border border-zinc-200 p-3">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-xl">{store.emoji}</span>
          <div>
            <div className="text-[14px] font-extrabold text-zinc-900">Prontos do nicho</div>
            <div className="text-[11px] text-zinc-500">Os mais usados por {store.name.toLowerCase()} · toque para adicionar</div>
          </div>
        </div>
        <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1">
          {PRESET_TABS.map((t) => (
            <Chip key={t.id} active={presetTab === t.id} onClick={() => setPresetTab(t.id)} className="h-8 px-3 text-[12px]">
              {t.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {presetTab === "selos" &&
            ph.badges.map((t) => (
              <Chip key={t} onClick={() => addEl(badge({ text: t, shape: "sticker" }))}>
                {t.replace(/\n/g, " ")}
              </Chip>
            ))}
          {presetTab === "faixas" &&
            ph.ribbons.map((t) => (
              <Chip key={t} onClick={() => addEl(ribbon({ text: t, style: "gradient" }))}>
                {t}
              </Chip>
            ))}
          {presetTab === "titulos" &&
            ph.headlines.map((t) => (
              <Chip key={t} onClick={() => addEl(headline({ text: t, size: 100, style: "gradient" }))}>
                {t.replace(/\n/g, " ")}
              </Chip>
            ))}
          {presetTab === "botoes" &&
            ph.ctas.map((t) => (
              <Chip
                key={t}
                onClick={() =>
                  addEl(cta({ text: t, style: "gradient", icon: /WHATS|FOTO DO/i.test(t) ? "whatsapp" : /BIO|LINK/i.test(t) ? "link" : /ARRASTA/i.test(t) ? "arrow" : "direct" }))
                }
              >
                {t}
              </Chip>
            ))}
          {presetTab === "pagamento" &&
            ph.payments.map((t) => (
              <Chip key={t} onClick={() => addEl(badge({ text: t, shape: "pill", bg: "none" }, { x: 0.5, y: 0.5, scale: 0.9 }))}>
                {t}
              </Chip>
            ))}
          {presetTab === "listas" &&
            ph.lists.map((t) => (
              <Chip key={t} onClick={() => addEl(list({ text: t, style: "glass" }))}>
                {t.split("\n").join(" · ")}
              </Chip>
            ))}
          {presetTab === "conversas" &&
            ph.chats.map(([ask, reply]) => (
              <button
                key={ask}
                onClick={() => addEl(chat({ ask, reply }, { x: 0.5, y: 0.5, scale: 0.9 }))}
                className="w-full rounded-2xl border border-zinc-200 bg-white p-2.5 text-left text-[12px] transition hover:border-pink-300 active:scale-[0.99]"
              >
                <span className="inline-block rounded-2xl rounded-bl-md bg-zinc-100 px-2.5 py-1.5 text-zinc-800">{interp(ask, vars)}</span>
                <span className="mt-1 flex justify-end">
                  <span className="bg-brand inline-block rounded-2xl rounded-br-md px-2.5 py-1.5 font-semibold text-white">{interp(reply, vars)}</span>
                </span>
              </button>
            ))}
          {presetTab === "notificacoes" &&
            ph.notifies.map(([title, text]) => (
              <button
                key={title}
                onClick={() => addEl(notify({ title, text }, { x: 0.5, y: 0.3, scale: 0.9 }))}
                className="flex w-full items-start gap-2.5 rounded-2xl border border-zinc-200 bg-white p-2.5 text-left transition hover:border-pink-300 active:scale-[0.99]"
              >
                <span className="bg-brand mt-0.5 h-8 w-8 shrink-0 rounded-lg" />
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-bold text-zinc-900">{interp(title, vars)}</span>
                  <span className="block text-[11.5px] text-zinc-500">{interp(text, vars)}</span>
                </span>
              </button>
            ))}
        </div>
      </div>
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
