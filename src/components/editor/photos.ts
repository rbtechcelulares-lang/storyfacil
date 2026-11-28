"use client";

import { fileToDataURL } from "@/lib/image";
import type { CollageCount } from "@/lib/types";
import { MAX_PHOTOS, useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";

export const COLLAGE_OPTIONS: CollageCount[] = [1, 2, 3, 4, 6];

/** Abre o seletor de fotos do celular/computador. */
export function pickFiles(multiple = true): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.style.display = "none";
    input.setAttribute("data-photo-picker", "1");
    input.onchange = () => {
      resolve(Array.from(input.files ?? []));
      input.remove();
    };
    document.body.appendChild(input);
    input.click();
  });
}

/**
 * Coloca as fotos escolhidas na arte. Se vier mais de uma foto e a arte
 * ainda não for colagem, vira colagem automaticamente (2, 3, 4 ou 6).
 */
export async function placePhotos(files: File[], at?: number) {
  if (!files.length) return;
  const editor = useEditor.getState();
  const assets = useAssets.getState();
  let count = editor.design.collage ?? 1;
  const n = Math.min(files.length, MAX_PHOTOS);
  if (at === undefined && n > 1 && n > count) {
    count = (COLLAGE_OPTIONS.find((c) => c >= n) ?? 6) as CollageCount;
    editor.setDesign({ collage: count });
  }
  let targets: number[];
  if (at !== undefined) {
    const empty = Array.from({ length: count }, (_, i) => i).filter((i) => i !== at && !assets.photos[i]);
    targets = [at, ...empty];
  } else if (count === 1) {
    targets = [0];
  } else {
    const empty = Array.from({ length: count }, (_, i) => i).filter((i) => !assets.photos[i]);
    const full = Array.from({ length: count }, (_, i) => i).filter((i) => assets.photos[i]);
    targets = [...empty, ...full];
  }
  const loaded = await Promise.all(files.slice(0, targets.length).map((f) => fileToDataURL(f, count > 1 ? 1600 : 2400, "image/jpeg")));
  const design = useEditor.getState().design;
  const cells = [...(design.cells ?? [])];
  let photo = design.photo;
  for (let k = 0; k < loaded.length; k++) {
    const i = targets[k];
    await useAssets.getState().setPhotoAt(i, loaded[k].src);
    if (i === 0) photo = { src: "idb", zoom: 1, dx: 0, dy: 0 };
    else cells[i] = { zoom: 1, dx: 0, dy: 0 };
  }
  useEditor.getState().setDesign({ photo, cells });
}

export async function choosePhotos(at?: number) {
  const files = await pickFiles(at === undefined);
  await placePhotos(files, at);
}
