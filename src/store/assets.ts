"use client";

import { del, get, set as idbSet } from "idb-keyval";
import { create } from "zustand";
import { loadImage } from "@/lib/colors";

export type PngAsset = { id: string; src: string; w: number; h: number };

/** até 6 fotos (colagem) */
export const MAX_PHOTOS = 6;

type AssetsState = {
  ready: boolean;
  /** fotos da arte (posição 0 = foto principal) */
  photos: (string | null)[];
  photoImgs: (HTMLImageElement | null)[];
  logoSrc: string | null;
  pngs: PngAsset[];
  logoImg: HTMLImageElement | null;
  pngImgs: Record<string, HTMLImageElement>;
  init: () => Promise<void>;
  setPhotoAt: (i: number, src: string | null) => Promise<void>;
  setLogo: (src: string | null) => Promise<void>;
  addPng: (a: PngAsset) => Promise<void>;
  removePng: (id: string) => Promise<void>;
};

const photoKey = (i: number) => (i === 0 ? "ep:photo" : `ep:photo:${i}`);

async function safeLoad(src: string | null | undefined) {
  if (!src) return null;
  try {
    return await loadImage(src);
  } catch {
    return null;
  }
}

/** Fotos, logo e PNGs ficam no IndexedDB do navegador (não pesam no localStorage). */
export const useAssets = create<AssetsState>()((set, getState) => ({
  ready: false,
  photos: Array(MAX_PHOTOS).fill(null),
  photoImgs: Array(MAX_PHOTOS).fill(null),
  logoSrc: null,
  pngs: [],
  logoImg: null,
  pngImgs: {},
  init: async () => {
    if (getState().ready) return;
    try {
      const keys = Array.from({ length: MAX_PHOTOS }, (_, i) => photoKey(i));
      const [photos, logoSrc, pngs] = await Promise.all([
        Promise.all(keys.map((k) => get<string>(k).then((v) => v ?? null))),
        get<string>("ep:logo"),
        get<PngAsset[]>("ep:pngs"),
      ]);
      const [photoImgs, logoImg] = await Promise.all([Promise.all(photos.map(safeLoad)), safeLoad(logoSrc)]);
      const list = pngs ?? [];
      const imgs = await Promise.all(list.map((p) => safeLoad(p.src)));
      const pngImgs: Record<string, HTMLImageElement> = {};
      list.forEach((p, i) => {
        if (imgs[i]) pngImgs[`png:${p.id}`] = imgs[i]!;
      });
      set({ photos, photoImgs, logoSrc: logoSrc ?? null, pngs: list, logoImg, pngImgs, ready: true });
    } catch {
      set({ ready: true });
    }
  },
  setPhotoAt: async (i, src) => {
    const img = await safeLoad(src);
    const photos = [...getState().photos];
    const photoImgs = [...getState().photoImgs];
    photos[i] = src;
    photoImgs[i] = img;
    set({ photos, photoImgs });
    try {
      if (src) await idbSet(photoKey(i), src);
      else await del(photoKey(i));
    } catch {}
  },
  setLogo: async (src) => {
    const logoImg = await safeLoad(src);
    set({ logoSrc: src, logoImg });
    try {
      if (src) await idbSet("ep:logo", src);
      else await del("ep:logo");
    } catch {}
  },
  addPng: async (a) => {
    const img = await safeLoad(a.src);
    const pngs = [a, ...getState().pngs].slice(0, 60);
    set({ pngs, pngImgs: img ? { ...getState().pngImgs, [`png:${a.id}`]: img } : getState().pngImgs });
    try {
      await idbSet("ep:pngs", pngs);
    } catch {}
  },
  removePng: async (id) => {
    const pngs = getState().pngs.filter((p) => p.id !== id);
    set({ pngs });
    try {
      await idbSet("ep:pngs", pngs);
    } catch {}
  },
}));
