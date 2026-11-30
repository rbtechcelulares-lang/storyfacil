"use client";

import clsx from "clsx";
import { Flame } from "lucide-react";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { slotFor } from "@/lib/elements";
import { CATEGORIES, getTemplate, templatesFor, type Template, type TemplateCategory } from "@/lib/templates";
import { FORMATS, type Design, type El } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { renderDesign } from "../exporter";
import { useDesignContext, useFontsReady, useStageProps } from "../useDesign";

/** miniaturas já desenhadas (por modelo + aparência atual) */
const cache = new Map<string, string>();

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Gera as miniaturas como imagens leves, uma de cada vez (fluido no celular). */
function useThumbs(list: Template[]) {
  const base = useStageProps();
  const { store, skin } = useDesignContext();
  const fontsReady = useFontsReady();
  const photos = useAssets((s) => s.photos);
  const logo = useAssets((s) => s.logoSrc);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const baseRef = useRef(base);
  useEffect(() => {
    baseRef.current = base;
  });

  const d = base.design;
  const currentCollageTpl = !!getTemplate(d.templateId)?.collage;
  const userCollage = currentCollageTpl ? 1 : (d.collage ?? 1);
  const key = hash(
    JSON.stringify([
      store.id,
      d.format,
      skin.id,
      base.palette,
      base.vars,
      d.useBrandPalette,
      userCollage,
      photos.map((p) => (p ? `${p.length}:${p.slice(-24)}` : 0)),
      logo ? logo.length : 0,
    ]),
  );

  useEffect(() => {
    if (!fontsReady) return;
    let cancelled = false;
    (async () => {
      for (const t of list) {
        const k = `${key}:${t.id}`;
        if (cache.has(k)) continue;
        await new Promise((r) => setTimeout(r, 16));
        if (cancelled) return;
        const b = baseRef.current;
        const format = b.design.format;
        const els: El[] = t.build(store).map((el) => {
          const [x, y, scale] = el.slot ? slotFor(el.slot, format) : [el.x, el.y, el.scale];
          return { ...el, x, y, scale };
        });
        const design: Design = {
          ...b.design,
          templateId: t.id,
          layout: t.layout,
          frame: t.frame,
          bg: skin.id === "padrao" ? t.bg : skin.bg === "dark" || t.bg !== "light" ? skin.bg : t.bg,
          shade: t.shade,
          collage: t.collage ?? userCollage,
          photo: { ...b.design.photo, dx: 0, dy: 0, zoom: 1 },
          cells: [],
          elements: els,
        };
        try {
          const url = await renderDesign({ ...b, design }, { format, width: 260, mime: "image/jpeg", quality: 0.8 });
          cache.set(k, url);
          if (!cancelled) bump();
        } catch {}
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [key, list, fontsReady, store, skin, userCollage]);

  return (id: string) => cache.get(`${key}:${id}`);
}

function Card({ t, src, active, hot, rank, onPick }: { t: Template; src?: string; active: boolean; hot?: boolean; rank?: number; onPick: () => void }) {
  const format = useEditor((s) => s.design.format);
  return (
    <button
      onClick={onPick}
      className={clsx(
        "group relative w-full overflow-hidden rounded-xl border bg-white text-left transition active:scale-[0.97]",
        active ? "ring-brand border-transparent" : "border-zinc-200",
      )}
    >
      <div className="relative overflow-hidden bg-zinc-100" style={{ aspectRatio: `${FORMATS[format].w} / ${FORMATS[format].h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt={t.name} className="h-full w-full object-cover" draggable={false} /> : <div className="h-full w-full animate-pulse bg-zinc-200" />}
        {hot && (
          <span className="bg-brand absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
            <Flame size={10} /> {rank}
          </span>
        )}
        {t.collage && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">{t.collage} fotos</span>
        )}
      </div>
      <div className="px-2 py-1.5">
        <div className="truncate text-[12px] font-bold text-zinc-800">{t.name}</div>
      </div>
    </button>
  );
}

export function TemplatesPanel({ onApplied }: { onApplied?: () => void }) {
  const { store } = useDesignContext();
  const current = useEditor((s) => s.design.templateId);
  const applyTemplate = useEditor((s) => s.applyTemplate);
  const all = useMemo(() => templatesFor(store), [store]);
  const hot = useMemo(() => store.featured.slice(0, 6).map((id) => all.find((t) => t.id === id)).filter((t): t is Template => !!t), [store, all]);
  const rest = useMemo(() => all.filter((t) => !hot.includes(t)), [all, hot]);
  const [cat, setCat] = useState<TemplateCategory | "todos">("todos");
  const shown = cat === "todos" ? rest : all.filter((t) => (t.category ?? "produto") === cat);
  const count = (c: TemplateCategory) => all.filter((t) => (t.category ?? "produto") === c).length;
  const ordered = useMemo(() => [...hot, ...rest], [hot, rest]);
  const thumb = useThumbs(ordered);
  const pick = (t: Template) => {
    applyTemplate(t, store);
    onApplied?.();
  };

  return (
    <div className="space-y-5">
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-[14px] font-extrabold text-zinc-900">
            <Flame size={16} className="text-pink-600" /> Em alta · {store.name}
          </h3>
          <span className="text-[11px] text-zinc-400">arraste →</span>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1">
          {hot.map((t, i) => (
            <div key={t.id} className="w-[34%] max-w-[150px] shrink-0 snap-start sm:w-[150px]">
              <Card t={t} src={thumb(t.id)} active={current === t.id} hot rank={i + 1} onPick={() => pick(t)} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-zinc-400">Todos os modelos · {all.length}</h3>
        <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4">
          <button
            onClick={() => setCat("todos")}
            className={clsx("h-8 shrink-0 rounded-full border px-3 text-[12px] font-bold", cat === "todos" ? "border-transparent bg-zinc-900 text-white" : "border-zinc-200 bg-white text-zinc-600")}
          >
            Todos
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={clsx("h-8 shrink-0 rounded-full border px-3 text-[12px] font-bold", cat === c.id ? "border-transparent bg-zinc-900 text-white" : "border-zinc-200 bg-white text-zinc-600")}
            >
              {c.label} <span className="opacity-60">{count(c.id)}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3">
          {shown.map((t) => (
            <Card key={t.id} t={t} src={thumb(t.id)} active={current === t.id} onPick={() => pick(t)} />
          ))}
        </div>
      </section>
    </div>
  );
}
