"use client";

import { del, get, set as idbSet } from "idb-keyval";
import { create } from "zustand";
import { loadImage } from "@/lib/colors";

export type PngAsset = { id: string; src: string; w: number; h: number };

type AssetsState = {
  ready: boolean;
  photoSrc: string | null;
  logoSrc: string | null;
  pngs: PngAsset[];
  photoImg: HTMLImageElement | null;
  logoImg: HTMLImageElement | null;
  pngImgs: Record<string, HTMLImageElement>;
  init: () => Promise<void>;
  setPhoto: (src: string | null) => Promise<void>;
  setLogo: (src: string | null) => Promise<void>;
  addPng: (a: PngAsset) => Promise<void>;
  removePng: (id: string) => Promise<void>;
};

async function safeLoad(src: string | null) {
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
  photoSrc: null,
  logoSrc: null,
  pngs: [],
  photoImg: null,
  logoImg: null,
  pngImgs: {},
  init: async () => {
    if (getState().ready) return;
    try {
      const [photoSrc, logoSrc, pngs] = await Promise.all([
        get<string>("ep:photo"),
        get<string>("ep:logo"),
        get<PngAsset[]>("ep:pngs"),
      ]);
      const [photoImg, logoImg] = await Promise.all([safeLoad(photoSrc ?? null), safeLoad(logoSrc ?? null)]);
      const list = pngs ?? [];
      const imgs = await Promise.all(list.map((p) => safeLoad(p.src)));
      const pngImgs: Record<string, HTMLImageElement> = {};
      list.forEach((p, i) => {
        if (imgs[i]) pngImgs[`png:${p.id}`] = imgs[i]!;
      });
      set({ photoSrc: photoSrc ?? null, logoSrc: logoSrc ?? null, pngs: list, photoImg, logoImg, pngImgs, ready: true });
    } catch {
      set({ ready: true });
    }
  },
  setPhoto: async (src) => {
    const photoImg = await safeLoad(src);
    set({ photoSrc: src, photoImg });
    try {
      if (src) await idbSet("ep:photo", src);
      else await del("ep:photo");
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
