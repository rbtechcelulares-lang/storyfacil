"use client";

import clsx from "clsx";
import Link from "next/link";
import { Crosshair, ImagePlus, Plus, X } from "lucide-react";
import { useState } from "react";
import type { CellView, PhotoLayout } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { Button, Section, Slider, Toggle } from "@/components/ui";
import { CollageIcon } from "../CanvasBar";
import { choosePhotos, COLLAGE_OPTIONS } from "../photos";
import { useDesignContext } from "../useDesign";

const LAYOUTS: { value: PhotoLayout; label: string; preview: React.ReactNode }[] = [
  { value: "cover", label: "Tela cheia", preview: <span className="absolute inset-0 rounded-md bg-zinc-400" /> },
  { value: "card", label: "Card", preview: <span className="absolute inset-x-2 inset-y-3 rounded-md bg-zinc-400 ring-2 ring-white" /> },
  { value: "split", label: "Dividido", preview: <span className="absolute inset-x-0 top-0 h-[58%] rounded-t-md bg-zinc-400" /> },
  { value: "arch", label: "Arco", preview: <span className="absolute inset-x-2 bottom-5 top-2 rounded-t-full bg-zinc-400" /> },
];

export function PhotoPanel() {
  const { design } = useDesignContext();
  const setDesign = useEditor((s) => s.setDesign);
  const photos = useAssets((s) => s.photos);
  const setPhotoAt = useAssets((s) => s.setPhotoAt);
  const logo = useAssets((s) => s.logoSrc);
  const count = design.collage ?? 1;
  const [active, setActive] = useState(0);
  const cur = Math.min(active, count - 1);

  const viewOf = (i: number): CellView => (i === 0 ? design.photo : design.cells?.[i] ?? { zoom: 1, dx: 0, dy: 0 });
  const setView = (i: number, patch: Partial<CellView>, history = true) => {
    if (i === 0) setDesign({ photo: { ...design.photo, ...patch } }, history);
    else {
      const cells = [...(design.cells ?? [])];
      cells[i] = { ...viewOf(i), ...patch };
      setDesign({ cells }, history);
    }
  };

  return (
    <div className="space-y-6">
      <Section title="Fotos e colagem">
        <div className="grid grid-cols-5 gap-2">
          {COLLAGE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setDesign({ collage: n })}
              className={clsx(
                "flex flex-col items-center gap-1 rounded-2xl border bg-white py-2 text-[11px] font-bold",
                count === n ? "ring-brand border-transparent text-zinc-900" : "border-zinc-200 text-zinc-500",
              )}
            >
              <CollageIcon n={n} className="h-7 w-5" />
              {n === 1 ? "Única" : `${n} fotos`}
            </button>
          ))}
        </div>

        <div className={clsx("grid gap-2", count <= 2 ? "grid-cols-2" : count === 3 ? "grid-cols-3" : "grid-cols-3")}>
          {Array.from({ length: count }, (_, i) => (
            <div
              key={i}
              className={clsx("group relative aspect-[3/4] overflow-hidden rounded-xl border bg-zinc-100", cur === i && count > 1 ? "ring-brand border-transparent" : "border-zinc-200")}
            >
              {photos[i] ? (
                <button className="h-full w-full" onClick={() => setActive(i)} aria-label={`Foto ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photos[i]!} alt="" className="h-full w-full object-cover" />
                </button>
              ) : (
                <button onClick={() => choosePhotos(i)} className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-zinc-500">
                  <Plus size={20} /> Foto {i + 1}
                </button>
              )}
              {photos[i] && (
                <>
                  <button
                    onClick={() => choosePhotos(i)}
                    className="absolute bottom-1 left-1 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-bold text-zinc-800 shadow"
                  >
                    Trocar
                  </button>
                  <button
                    onClick={() => setPhotoAt(i, null)}
                    className="absolute right-1 top-1 rounded-lg bg-white/90 p-1 text-red-500 shadow"
                    aria-label={`Remover foto ${i + 1}`}
                  >
                    <X size={14} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <Button size="sm" onClick={() => choosePhotos()}>
          <ImagePlus size={16} /> {count > 1 ? "Escolher várias fotos" : photos[0] ? "Trocar foto" : "Escolher foto"}
        </Button>

        {photos[cur] && (
          <div className="space-y-2 rounded-2xl bg-zinc-50 p-3">
            {count > 1 && <div className="text-[12px] font-semibold text-zinc-500">Ajustando a foto {cur + 1}</div>}
            <Slider label="Zoom" value={viewOf(cur).zoom} min={1} max={3} onChange={(zoom) => setView(cur, { zoom }, false)} format={(v) => `${Math.round(v * 100)}%`} />
            <Button size="sm" variant="soft" onClick={() => setView(cur, { dx: 0, dy: 0, zoom: 1 })}>
              <Crosshair size={14} /> Centralizar
            </Button>
          </div>
        )}
        <p className="text-[12px] text-zinc-400">Dica: arraste cada foto dentro do quadro para reposicionar.</p>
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
