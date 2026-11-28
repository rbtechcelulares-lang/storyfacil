"use client";

import clsx from "clsx";
import { ArrowLeft, ImagePlus, LogOut, RefreshCw, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button, Chip, Input, Label, Section, Slider, Toggle } from "@/components/ui";
import { signOut, useUser } from "@/lib/auth-client";
import { extractPaletteFromImage, type Palette, type PaletteToken } from "@/lib/colors";
import { fileToDataURL } from "@/lib/image";
import { getStore } from "@/lib/stores";
import { useAssets } from "@/store/assets";
import { useSettings } from "@/store/settings";

const TOKEN_NAMES: [PaletteToken, string][] = [
  ["primary", "Principal"],
  ["secondary", "Secundária"],
  ["accent", "Destaque"],
  ["dark", "Escuro"],
];

export default function SettingsPage() {
  const router = useRouter();
  const s = useSettings();
  const { email, demo } = useUser();
  const logoSrc = useAssets((a) => a.logoSrc);
  const initAssets = useAssets((a) => a.init);
  const setLogo = useAssets((a) => a.setLogo);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const store = getStore(s.storeType);

  useEffect(() => {
    initAssets();
  }, [initAssets]);

  const onLogo = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const { src } = await fileToDataURL(file, 800, "image/png");
      await setLogo(src);
      const pal = await extractPaletteFromImage(src);
      if (pal) s.set({ brandPalette: pal });
    } finally {
      setBusy(false);
    }
  };

  const reExtract = async () => {
    if (!logoSrc) return;
    const pal = await extractPaletteFromImage(logoSrc);
    if (pal) s.set({ brandPalette: pal });
  };

  const setColor = (k: PaletteToken, v: string) => {
    const base: Palette = s.brandPalette ?? { ...store.palette };
    s.set({ brandPalette: { ...base, [k]: v.toUpperCase() } });
  };

  return (
    <div className="min-h-dvh pb-16">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur">
        <Link href="/app" className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-zinc-100" aria-label="Voltar">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-[17px] font-extrabold">Configurações</h1>
        <span className="ml-auto">
          <Logo size={26} />
        </span>
      </header>

      <div className="mx-auto max-w-2xl space-y-6 px-4 pt-6">
        {/* LOGO */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5">
          <Section title="Sua logo">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
            <div className="flex items-center gap-4">
              <button
                onClick={() => fileRef.current?.click()}
                className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-zinc-300 bg-[conic-gradient(#f4f4f5_25%,#fff_0_50%,#f4f4f5_0_75%,#fff_0)] bg-[length:16px_16px] p-2 hover:border-pink-300"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {logoSrc ? <img src={logoSrc} alt="Logo" className="max-h-full max-w-full object-contain" /> : <ImagePlus className="text-zinc-400" size={30} />}
              </button>
              <div className="space-y-2">
                <p className="text-[13px] text-zinc-500">PNG com fundo transparente fica melhor. Ela vira marca d’água e gera a paleta de cores da sua marca.</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => fileRef.current?.click()} disabled={busy}>
                    <ImagePlus size={15} /> {logoSrc ? "Trocar logo" : "Enviar logo"}
                  </Button>
                  {logoSrc && (
                    <Button size="sm" variant="danger" onClick={() => setLogo(null)}>
                      <Trash2 size={14} /> Remover
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* PALETA DA MARCA */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5">
          <Section
            title="Cores da marca"
            action={
              logoSrc ? (
                <Button size="sm" variant="ghost" onClick={reExtract}>
                  <RefreshCw size={14} /> Tirar da logo
                </Button>
              ) : undefined
            }
          >
            <p className="text-[13px] text-zinc-500">
              Use em qualquer skin com “Cores da minha logo” (aba Datas). Toque numa cor para ajustar.
            </p>
            <div className="grid grid-cols-4 gap-3">
              {TOKEN_NAMES.map(([k, name]) => {
                const value = (s.brandPalette ?? store.palette)[k];
                return (
                  <label key={k} className="cursor-pointer text-center">
                    <span className="relative mx-auto block h-14 w-14 rounded-2xl border border-black/10 shadow-sm" style={{ background: value }}>
                      <input type="color" value={value} onChange={(e) => setColor(k, e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    </span>
                    <span className="mt-1 block text-[11px] font-semibold text-zinc-600">{name}</span>
                    <span className="block text-[10px] uppercase text-zinc-400">{value}</span>
                  </label>
                );
              })}
            </div>
          </Section>
        </div>

        {/* MARCA D'ÁGUA */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5">
          <Section title="Marca d’água">
            <Toggle
              checked={s.watermark.defaultOn}
              onChange={(defaultOn) => s.set({ watermark: { ...s.watermark, defaultOn } })}
              label="Ligada em novas artes"
              hint="Dá para ligar/desligar por arte na aba Foto"
            />
            <div>
              <Label>Posição</Label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["center", "Centro esmaecida"],
                    ["corner", "Canto"],
                    ["tile", "Mosaico"],
                  ] as const
                ).map(([v, l]) => (
                  <Chip key={v} active={s.watermark.position === v} onClick={() => s.set({ watermark: { ...s.watermark, position: v } })}>
                    {l}
                  </Chip>
                ))}
              </div>
            </div>
            <Slider label="Opacidade" value={s.watermark.opacity} min={0.04} max={0.6} onChange={(opacity) => s.set({ watermark: { ...s.watermark, opacity } })} format={(v) => `${Math.round(v * 100)}%`} />
            <Slider label="Tamanho" value={s.watermark.size} min={0.4} max={1.8} onChange={(size) => s.set({ watermark: { ...s.watermark, size } })} format={(v) => `${Math.round(v * 100)}%`} />
            {!logoSrc && <p className="rounded-xl bg-amber-50 p-3 text-[13px] text-amber-700">Envie sua logo acima para ativar a marca d’água.</p>}
          </Section>
        </div>

        {/* LOJA */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5">
          <Section
            title="Sua loja"
            action={
              <Button size="sm" variant="soft" onClick={() => router.push("/app/loja")}>
                <Store size={14} /> {store.emoji} {store.name}
              </Button>
            }
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Nome da loja</Label>
                <Input value={s.storeName} onChange={(e) => s.set({ storeName: e.target.value })} placeholder="Ex: RB Tech" />
              </div>
              <div>
                <Label>Instagram</Label>
                <Input value={s.instagram} onChange={(e) => s.set({ instagram: e.target.value.replace(/\s/g, "") })} placeholder="@sualoja" />
              </div>
              <div>
                <Label>WhatsApp</Label>
                <Input value={s.whatsapp} inputMode="tel" onChange={(e) => s.set({ whatsapp: e.target.value })} placeholder="(48) 99999-9999" />
              </div>
              <div>
                <Label>Cidade</Label>
                <Input value={s.city} onChange={(e) => s.set({ city: e.target.value })} placeholder="Ex: Florianópolis" />
              </div>
            </div>
            <p className="text-[12px] text-zinc-400">A IA usa esses dados na legenda e nas hashtags locais.</p>
          </Section>
        </div>

        {/* CONTA */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5">
          <Section title="Conta">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold">{email}</div>
                <div className={clsx("text-[12px]", demo ? "text-amber-600" : "text-emerald-600")}>{demo ? "Modo demonstração" : "Acesso ativo"}</div>
              </div>
              <Button
                size="sm"
                variant="soft"
                onClick={async () => {
                  await signOut();
                  router.replace("/login");
                }}
              >
                <LogOut size={14} /> Sair
              </Button>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
