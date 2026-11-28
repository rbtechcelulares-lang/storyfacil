"use client";

import { useEffect, useRef, useState } from "react";
import { FORMATS } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { DesignStage } from "./DesignStage";
import { choosePhotos } from "./photos";
import { useFontsReady, useStageProps } from "./useDesign";

export default function EditorCanvas() {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const fontsReady = useFontsReady();
  const assetsReady = useAssets((s) => s.ready);
  const stageProps = useStageProps();
  const format = useEditor((s) => s.design.format);
  const selectedId = useEditor((s) => s.selectedId);
  const select = useEditor((s) => s.select);
  const updateEl = useEditor((s) => s.updateEl);
  const setDesign = useEditor((s) => s.setDesign);
  const requestEdit = useEditor((s) => s.requestEdit);
  const removeEl = useEditor((s) => s.removeEl);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // atalhos de teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        removeEl(selectedId);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (e.key === "Escape") select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, removeEl, undo, redo, select]);

  const { w: W, h: H } = FORMATS[format];
  const displayWidth = size.w && size.h ? Math.floor(Math.min(size.w, (size.h * W) / H)) : 0;

  return (
    <div ref={box} className="relative flex h-full w-full items-center justify-center" style={{ touchAction: "none" }}>
      {displayWidth > 0 && fontsReady && assetsReady ? (
        <div className="overflow-hidden rounded-[18px] shadow-2xl shadow-black/30 ring-1 ring-black/10" style={{ width: displayWidth }}>
          <DesignStage
            {...stageProps}
            format={format}
            displayWidth={displayWidth}
            interactive
            selectedId={selectedId}
            fontsKey={fontsReady ? 1 : 0}
            onSelect={select}
            onElementChange={(id, patch) => updateEl(id, patch)}
            onCellChange={(i, patch, live) => {
              const d = useEditor.getState().design;
              if (i === 0) setDesign({ photo: { ...d.photo, ...patch } }, !live);
              else {
                const cells = [...(d.cells ?? [])];
                cells[i] = { ...(cells[i] ?? { zoom: 1, dx: 0, dy: 0 }), ...patch };
                setDesign({ cells }, !live);
              }
            }}
            onEditText={requestEdit}
            onEmptyPhotoClick={(i) => choosePhotos(i)}
          />
        </div>
      ) : (
        <div className="h-24 w-24 animate-pulse rounded-2xl bg-zinc-200" />
      )}
    </div>
  );
}
