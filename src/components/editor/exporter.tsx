"use client";

import type Konva from "konva";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { dataURLtoBlob } from "@/lib/image";
import { FORMATS, type FormatId } from "@/lib/types";
import { DesignStage, type DesignStageProps } from "./DesignStage";

type ExportOpts = { format: FormatId; width?: number; mime?: "image/jpeg" | "image/png"; quality?: number };

/** Renderiza o design num palco invisível e devolve a imagem em alta (1080px). */
export async function renderDesign(props: Omit<DesignStageProps, "displayWidth" | "format">, opts: ExportOpts): Promise<string> {
  const { w } = FORMATS[opts.format];
  const target = opts.width ?? w;
  const display = 270;
  const div = document.createElement("div");
  div.style.cssText = "position:fixed;left:-30000px;top:0;pointer-events:none;opacity:0;";
  document.body.appendChild(div);
  const root = createRoot(div);
  let stage: Konva.Stage | null = null;
  try {
    flushSync(() => {
      root.render(
        <DesignStage
          {...props}
          ref={(s) => {
            stage = s;
          }}
          format={opts.format}
          displayWidth={display}
          interactive={false}
          selectedId={null}
        />,
      );
    });
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    if (!stage) throw new Error("Falha ao preparar a imagem");
    return (stage as Konva.Stage).toDataURL({
      pixelRatio: target / display,
      mimeType: opts.mime ?? "image/jpeg",
      quality: opts.quality ?? 0.93,
    });
  } finally {
    root.unmount();
    div.remove();
  }
}

export function fileNameFor(format: FormatId, ext: string) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${String(d.getSeconds()).padStart(2, "0")}`;
  return `easypost-${format}-${stamp}.${ext}`;
}

export function downloadDataURL(dataURL: string, name: string) {
  const blob = dataURLtoBlob(dataURL);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** No celular abre a folha de compartilhar (Instagram, salvar na galeria...). */
export async function shareDataURLs(items: { dataURL: string; name: string }[], text?: string): Promise<boolean> {
  const files = items.map((i) => new File([dataURLtoBlob(i.dataURL)], i.name, { type: dataURLtoBlob(i.dataURL).type }));
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files })) {
    try {
      await nav.share({ files, text });
      return true;
    } catch (e) {
      if ((e as Error).name === "AbortError") return true;
      return false;
    }
  }
  return false;
}

export function canShareFiles() {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    const f = new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" });
    return !!nav.share && !!nav.canShare?.({ files: [f] }) && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  } catch {
    return false;
  }
}
