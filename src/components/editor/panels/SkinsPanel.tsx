"use client";

import clsx from "clsx";
import Link from "next/link";
import { formatDateBR, SKINS, upcomingSkins } from "@/lib/skins";
import { palettesFor } from "@/lib/palette";
import type { BgStyle } from "@/lib/types";
import { useEditor } from "@/store/editor";
import { Chip, Section, Toggle } from "@/components/ui";
import { useDesignContext } from "../useDesign";

export function SkinsPanel() {
  const { design, store, skin, settings } = useDesignContext();
  const applySkin = useEditor((s) => s.applySkin);
  const setDesign = useEditor((s) => s.setDesign);
  const decorOn = useEditor((s) => s.decorOn);
  const setDecor = useEditor((s) => s.setDecor);
  const upcoming = upcomingSkins().slice(0, 2);
  const palettes = palettesFor(skin, store);

  return (
    <div className="space-y-6">
      <Section title="Em alta agora">
        <div className="grid grid-cols-2 gap-2">
          {upcoming.map(({ skin: s, date, days }) => (
            <button
              key={s.id}
              onClick={() => applySkin(s.id)}
              className={clsx(
                "rounded-2xl p-3 text-left text-white transition active:scale-[0.98]",
                design.skinId === s.id && "ring-brand",
              )}
              style={{ background: `linear-gradient(135deg, ${s.palettes[0].colors.primary}, ${s.palettes[0].colors.secondary})` }}
            >
              <div className="text-2xl">{s.emoji}</div>
              <div className="mt-1 text-[14px] font-extrabold leading-tight">{s.name}</div>
              <div className="text-[11px] opacity-85">
                {days <= 0 ? "é agora!" : days === 1 ? "amanhã" : `em ${days} dias`} · {formatDateBR(date)}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Datas comemorativas">
        <div className="grid grid-cols-3 gap-2">
          {SKINS.map((s) => (
            <button
              key={s.id}
              onClick={() => applySkin(s.id)}
              className={clsx(
                "flex flex-col items-center gap-1 rounded-2xl border bg-white px-1 py-2.5 text-center transition active:scale-95",
                design.skinId === s.id ? "ring-brand border-transparent" : "border-zinc-200",
              )}
            >
              <span className="text-2xl">{s.emoji}</span>
              <span className="text-[11px] font-bold leading-tight text-zinc-700">{s.name}</span>
              <span className="mt-0.5 flex">
                {(s.id === "padrao" ? [store.palette, s.palettes[0].colors] : s.palettes.slice(0, 2).map((p) => p.colors)).map((c, i) => (
                  <span key={i} className="-ml-1 h-3.5 w-3.5 rounded-full border-2 border-white first:ml-0" style={{ background: c.primary }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title={`Gama de cores · ${skin.name}`}>
        <div className="grid grid-cols-2 gap-2">
          {palettes.map((p, i) => {
            const active = !design.useBrandPalette && design.paletteIndex === i;
            return (
              <button
                key={p.name}
                onClick={() => setDesign({ paletteIndex: i, useBrandPalette: false })}
                className={clsx("flex items-center gap-2 rounded-xl border bg-white p-2 text-left", active ? "ring-brand border-transparent" : "border-zinc-200")}
              >
                <span className="flex">
                  {[p.colors.primary, p.colors.secondary, p.colors.accent].map((c, j) => (
                    <span key={j} className="-ml-1.5 h-6 w-6 rounded-full border-2 border-white first:ml-0" style={{ background: c }} />
                  ))}
                </span>
                <span className="text-[12px] font-semibold text-zinc-700">{p.name}</span>
              </button>
            );
          })}
          <button
            disabled={!settings.brandPalette}
            onClick={() => setDesign({ useBrandPalette: true })}
            className={clsx(
              "col-span-2 flex items-center gap-2 rounded-xl border bg-white p-2 text-left disabled:opacity-60",
              design.useBrandPalette ? "ring-brand border-transparent" : "border-zinc-200",
            )}
          >
            <span className="flex">
              {settings.brandPalette ? (
                [settings.brandPalette.primary, settings.brandPalette.secondary, settings.brandPalette.accent].map((c, j) => (
                  <span key={j} className="-ml-1.5 h-6 w-6 rounded-full border-2 border-white first:ml-0" style={{ background: c }} />
                ))
              ) : (
                <span className="story-ring h-6 w-6 rounded-full" />
              )}
            </span>
            <span className="text-[12px] font-semibold text-zinc-700">
              Cores da minha logo
              {!settings.brandPalette && (
                <Link href="/app/configuracoes" className="ml-1 text-pink-600 underline">
                  (envie a logo)
                </Link>
              )}
            </span>
          </button>
        </div>
      </Section>

      {skin.decor.length > 0 && <Toggle checked={decorOn} onChange={setDecor} label="Enfeites da data" hint="Emojis decorativos que combinam com a data" />}

      {design.layout !== "cover" && (
        <Section title="Fundo">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["gradient", "Degradê"],
                ["solid", "Sólido"],
                ["dark", "Escuro"],
                ["light", "Claro"],
              ] as [BgStyle, string][]
            ).map(([v, l]) => (
              <Chip key={v} active={design.bg === v} onClick={() => setDesign({ bg: v })}>
                {l}
              </Chip>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
