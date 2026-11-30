"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Palette } from "@/lib/colors";
import { DEFAULT_INSTALLMENTS, type InstallmentSettings } from "@/lib/installments";
import type { StoreTypeId } from "@/lib/types";

export type WatermarkSettings = {
  opacity: number;
  size: number;
  position: "center" | "corner" | "tile";
  /** ligada por padrão em novos designs */
  defaultOn: boolean;
};

export type SettingsState = {
  storeType: StoreTypeId | null;
  storeName: string;
  instagram: string;
  whatsapp: string;
  city: string;
  brandPalette: Palette | null;
  watermark: WatermarkSettings;
  captionTone: string;
  /** juros / parcelamento usados no cálculo das parcelas */
  installments: InstallmentSettings;
  set: (patch: Partial<Omit<SettingsState, "set">>) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      storeType: null,
      storeName: "",
      instagram: "",
      whatsapp: "",
      city: "",
      brandPalette: null,
      watermark: { opacity: 0.14, size: 1, position: "center", defaultOn: true },
      captionTone: "vendedor",
      installments: DEFAULT_INSTALLMENTS,
      set: (patch) => set(patch),
    }),
    { name: "easypost-settings", version: 1 },
  ),
);
