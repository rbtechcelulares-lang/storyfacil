"use client";

import clsx from "clsx";
import { Camera, LayoutGrid, Sparkles } from "lucide-react";
import { useState } from "react";
import type { CollageCount } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { choosePhotos, COLLAGE_OPTIONS } from "./photos";

/** Mini desenho da grade da colagem */
export function CollageIcon({ n, className }: { n: CollageCount; className?: string }) {
  const cells: [number, number, number, number][] =
    n === 1
      ? [[0, 0, 12, 20]]
      : n === 2
        ? [
            [0, 0, 12, 9.5],
            [0, 10.5, 12, 9.5],
          ]
        : n === 3
          ? [
              [0, 0, 12, 10.5],
              [0, 11.5, 5.5, 8.5],
              [6.5, 11.5, 5.5, 8.5],
            ]
          : n === 4
            ? [
                [0, 0, 5.5, 9.5],
                [6.5, 0, 5.5, 9.5],
                [0, 10.5, 5.5, 9.5],
                [6.5, 10.5, 5.5, 9.5],
              ]
            : [
                [0, 0, 5.5, 6],
                [6.5, 0, 5.5, 6],
                [0, 7, 5.5, 6],
                [6.5, 7, 5.5, 6],
                [0, 14, 5.5, 6],
                [6.5, 14, 5.5, 6],
              ];
  return (
    <svg viewBox="-1 -1 14 22" className={className} aria-hidden>
      {cells.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={1.6} fill="currentColor" />
      ))}
    </svg>
  );
}

/** Barra logo abaixo da pré-visualização: foto, colagem e IA. */
export function CanvasBar({ onAi }: { onAi: () => void }) {
  const [collageOpen, setCollageOpen] = useState(false);
  const count = useEditor((s) => s.design.collage ?? 1);
  const setDesign = useEditor((s) => s.setDesign);
  const photos = useAssets((s) => s.photos);
  const filled = photos.slice(0, count).filter(Boolean).length;
  const label = count > 1 ? (filled < count ? `Fotos ${filled}/${count}` : "Trocar fotos") : photos[0] ? "Trocar foto" : "Adicionar foto";

  return (
    <div className="relative flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap pt-2 sm:gap-2 sm:pt-4">
      {collageOpen && (
        <div className="absolute bottom-full left-1/2 z-10 mb-2 flex -translate-x-1/2 gap-1.5 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl">
          {COLLAGE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => {
                setDesign({ collage: n });
                setCollageOpen(false);
              }}
              className={clsx(
                "flex h-14 w-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition",
                count === n ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100",
              )}
              aria-label={n === 1 ? "Foto única" : `Colagem com ${n} fotos`}
            >
              <CollageIcon n={n} className="h-6 w-4" />
              {n === 1 ? "1 foto" : `${n} fotos`}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => choosePhotos()}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-900 px-4 text-[13px] font-bold text-white shadow-lg shadow-black/15 transition active:scale-95 sm:h-11 sm:px-5 sm:text-[14px]"
      >
        <Camera size={18} /> {label}
      </button>
      <button
        onClick={() => setCollageOpen((v) => !v)}
        className={clsx(
          "inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold transition active:scale-95 sm:h-11 sm:px-3.5",
          collageOpen || count > 1 ? "border-zinc-900 bg-white text-zinc-900" : "border-zinc-200 bg-white text-zinc-700",
        )}
        aria-label="Colagem"
      >
        <LayoutGrid size={17} /> <span className="hidden sm:inline">Colagem</span>
      </button>
      <button
        onClick={onAi}
        className="bg-brand inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-extrabold text-white shadow-md shadow-pink-500/30 transition active:scale-95"
      >
        <Sparkles size={15} /> Gerar com IA
      </button>
    </div>
  );
}
