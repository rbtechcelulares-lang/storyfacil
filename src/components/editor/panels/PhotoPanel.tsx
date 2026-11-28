"use client";

import clsx from "clsx";
import Link from "next/link";
import { Crosshair, ImagePlus, Trash2 } from "lucide-react";
import type { PhotoLayout } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { Button, Section, Slider, Toggle } from "@/components/ui";
import { useDesignContext } from "../useDesign";

const LAYOUTS: { value: PhotoLayout; label: string; preview: React.ReactNode }[] = [
  { value: "cover", label: "Tela cheia", preview: <span className="absolute inset-0 rounded-md bg-zinc-400" /> },
  { value: "card", label: "Card", preview: <span className="absolute inset-x-2 inset-y-3 rounded-md bg-zinc-400 ring-2 ring-white" /> },
  { value: "split", label: "Dividido", preview: <span className="absolute inset-x-0 top-0 h-[58%] rounded-t-md bg-zinc-400" /> },
  { value: "arch", label: "Arco", preview: <span className="absolute inset-x-2 bottom-5 top-2 rounded-t-full bg-zinc-400" /> },
];

export function PhotoPanel({ onPickPhoto }: { onPickPhoto: () => void }) {
  const { design } = useDesignContext();
  const setDesign = useEditor((s) => s.setDesign);
  const photoSrc = useAssets((s) => s.photoSrc);
  const setPhoto = useAssets((s) => s.setPhoto);
  const logo = useAssets((s) => s.logoSrc);

  return (
    <div className="space-y-6">
      <Section title="Foto do produto">
        <div className="flex items-center gap-3">
          <div className="h-20 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photoSrc && <img src={photoSrc} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={onPickPhoto}>
              <ImagePlus size={16} /> {photoSrc ? "Trocar foto" : "Escolher foto"}
            </Button>
            {photoSrc && (
              <Button size="sm" variant="danger" onClick={() => setPhoto(null)}>
                <Trash2 size={14} /> Remover
              </Button>
            )}
          </div>
        </div>
        {photoSrc && (
          <>
            <Slider label="Zoom" value={design.photo.zoom} min={1} max={3} onChange={(zoom) => setDesign({ photo: { ...design.photo, zoom } }, false)} format={(v) => `${Math.round(v * 100)}%`} />
            <Button size="sm" variant="soft" onClick={() => setDesign({ photo: { ...design.photo, dx: 0, dy: 0, zoom: 1 } })}>
              <Crosshair size={14} /> Centralizar foto
            </Button>
            <p className="text-[12px] text-zinc-400">Dica: arraste a foto no quadro para reposicionar.</p>
          </>
        )}
      </Section>

      <Section title="Layout da foto">
        <div className="grid grid-cols-4 gap-2">
          {LAYOUTS.map((l) => (
            <button
              key={l.value}
              onClick={() => setDesign({ layout: l.value, frame: undefined })}
              className={clsx(
                "flex flex-col items-center gap-1.5 rounded-2xl border bg-white p-2 text-[11px] font-semibold text-zinc-700",
                design.layout === l.value ? "ring-brand border-transparent" : "border-zinc-200",
              )}
            >
              <span className="relative block h-14 w-8 rounded-md bg-zinc-200">{l.preview}</span>
              {l.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Leitura do texto">
        <Slider label="Escurecer foto" value={design.shade} min={0} max={0.8} onChange={(shade) => setDesign({ shade }, false)} format={(v) => `${Math.round(v * 100)}%`} />
      </Section>

      <Section title="Marca d'água">
        <Toggle
          checked={design.watermark}
          onChange={(watermark) => setDesign({ watermark })}
          label="Logo esmaecida sobre a foto"
          hint={logo ? "Ajuste opacidade e posição em Configurações" : "Envie sua logo em Configurações"}
        />
        {!logo && (
          <Link href="/app/configuracoes" className="text-[13px] font-semibold text-pink-600 underline">
            Enviar minha logo →
          </Link>
        )}
      </Section>
    </div>
  );
}
