"use client";

import clsx from "clsx";
import { useMemo } from "react";
import { slotFor } from "@/lib/elements";
import { templatesFor, type Template } from "@/lib/templates";
import type { Design, El } from "@/lib/types";
import { useEditor } from "@/store/editor";
import { DesignStage } from "../DesignStage";
import { useDesignContext, useFontsReady, useStageProps } from "../useDesign";

function Thumb({ t, width }: { t: Template; width: number }) {
  const base = useStageProps();
  const { store, skin } = useDesignContext();
  const format = base.design.format;
  const design: Design = useMemo(() => {
    const els: El[] = t.build(store).map((el) => {
      const [x, y, scale] = el.slot ? slotFor(el.slot, format) : [el.x, el.y, el.scale];
      return { ...el, x, y, scale };
    });
    return {
      ...base.design,
      templateId: t.id,
      layout: t.layout,
      frame: t.frame,
      bg: skin.id === "padrao" ? t.bg : skin.bg === "dark" || t.bg !== "light" ? skin.bg : t.bg,
      shade: t.shade,
      photo: { ...base.design.photo, dx: 0, dy: 0, zoom: 1 },
      elements: els,
    };
  }, [t, store, format, base.design, skin]);
  return <DesignStage {...base} design={design} format={format} displayWidth={width} interactive={false} />;
}

export function TemplatesPanel() {
  const { store } = useDesignContext();
  const fontsReady = useFontsReady();
  const current = useEditor((s) => s.design.templateId);
  const applyTemplate = useEditor((s) => s.applyTemplate);
  const format = useEditor((s) => s.design.format);
  const list = useMemo(() => templatesFor(store), [store]);

  return (
    <div>
      <p className="mb-3 text-[13px] text-zinc-500">
        Modelos para <b className="text-zinc-800">{store.name}</b>. Toque para aplicar — os textos já vêm com os dados do produto.
      </p>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3">
        {list.map((t) => (
          <button
            key={t.id}
            onClick={() => applyTemplate(t, store)}
            className={clsx(
              "group overflow-hidden rounded-xl border bg-white text-left transition hover:-translate-y-0.5 hover:shadow-lg",
              current === t.id ? "ring-brand border-transparent" : "border-zinc-200",
            )}
          >
            <div
              className="ep-thumb pointer-events-none relative overflow-hidden bg-zinc-100"
              style={{ aspectRatio: format === "story" ? "9 / 16" : format === "post" ? "4 / 5" : "1 / 1" }}
            >
              {fontsReady ? <Thumb t={t} width={200} /> : null}
            </div>
            <div className="px-2 py-1.5">
              <div className="truncate text-[12px] font-bold text-zinc-800">{t.name}</div>
              {t.stores !== "all" && <div className="text-[10px] font-semibold text-pink-600">Exclusivo</div>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
