"use client";

import { useEffect, useMemo, useState } from "react";
import { ensureFonts } from "@/lib/fonts";
import { activePalette } from "@/lib/palette";
import { getSkin } from "@/lib/skins";
import { getStore } from "@/lib/stores";
import { resolveVars } from "@/lib/vars";
import { useAssets } from "@/store/assets";
import { productFor, useEditor } from "@/store/editor";
import { useSettings } from "@/store/settings";
import type { DesignStageProps } from "./DesignStage";

/** Tudo que é derivado do estado: loja, skin, paleta e variáveis do produto. */
export function useDesignContext() {
  const design = useEditor((s) => s.design);
  const products = useEditor((s) => s.products);
  const settings = useSettings();
  const store = getStore(settings.storeType);
  const skin = getSkin(design.skinId);
  const product = useMemo(() => productFor(products, store), [products, store]);
  const palette = useMemo(
    () => activePalette(design, skin, store, settings.brandPalette),
    [design, skin, store, settings.brandPalette],
  );
  const vars = useMemo(
    () =>
      resolveVars(
        store,
        product,
        { storeName: settings.storeName, instagram: settings.instagram, whatsapp: settings.whatsapp, city: settings.city, pay: settings.installments },
        skin,
      ),
    [store, product, settings.storeName, settings.instagram, settings.whatsapp, settings.city, settings.installments, skin],
  );
  return { design, store, skin, product, palette, vars, settings };
}

/** Props estáticas do palco (sem interação) para o formato pedido. */
export function useStageProps(): Omit<DesignStageProps, "displayWidth" | "format"> {
  const { design, skin, palette, vars, settings } = useDesignContext();
  const photos = useAssets((s) => s.photoImgs);
  const logo = useAssets((s) => s.logoImg);
  const images = useAssets((s) => s.pngImgs);
  return {
    design,
    skin,
    palette,
    vars,
    photos,
    logo,
    images,
    watermark: { opacity: settings.watermark.opacity, size: settings.watermark.size, position: settings.watermark.position },
  };
}

export function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    ensureFonts().then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
