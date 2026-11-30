"use client";

import { chat, countdown, notify, stock } from "@/lib/elements";
import type { ComposePlan, ComposeRequest } from "@/lib/compose";
import { fallbackPlan } from "@/lib/compose";
import { activePalette, backgroundColors } from "@/lib/palette";
import { getSkin } from "@/lib/skins";
import type { StoreType } from "@/lib/stores";
import { getTemplate, templatesFor } from "@/lib/templates";
import { FORMATS, type El, type FormatId } from "@/lib/types";
import { displayEl, resolveVars } from "@/lib/vars";
import { useSettings } from "@/store/settings";
import { useAssets } from "@/store/assets";
import { productFor, useEditor } from "@/store/editor";
import type { DesignStageProps } from "./DesignStage";
import { renderEl, type RenderCtx } from "./renderers";

type StageProps = Omit<DesignStageProps, "displayWidth" | "format">;

function ctxFor(props: StageProps, format: FormatId): RenderCtx {
  const { w: W, h: H } = FORMATS[format];
  const d = props.design;
  const bg = backgroundColors(d.layout === "cover" ? "dark" : d.bg, props.palette);
  return {
    palette: props.palette,
    skin: props.skin,
    base: d.layout === "cover" ? props.palette.dark : bg.base,
    canvasW: W,
    canvasH: H,
    logo: props.logo,
    images: props.images,
    interactive: false,
  };
}

/**
 * Organiza os stickers: empurra para baixo quem estiver sobrepondo e,
 * se não couber na área segura, diminui tudo um pouco.
 */
export function arrange(elements: El[], props: StageProps, format: FormatId): El[] {
  const { w: W, h: H } = FORMATS[format];
  const ctx = ctxFor(props, format);
  const top = (format === "story" ? 0.11 : 0.035) * H;
  const bottom = (format === "story" ? 0.89 : 0.965) * H;
  const gap = 0.012 * H;

  const movable = elements.filter((e) => !e.fromSkin);
  const sizes = new Map(
    movable.map((e) => {
      const r = renderEl(displayEl(e, props.vars, props.skin), ctx);
      const rad = (e.rotation * Math.PI) / 180;
      const w = e.kind === "ribbon" ? W / e.scale : Math.abs(r.w * Math.cos(rad)) + Math.abs(r.h * Math.sin(rad));
      const h = e.kind === "ribbon" ? r.h + Math.abs(W * Math.sin(rad)) / e.scale : Math.abs(r.w * Math.sin(rad)) + Math.abs(r.h * Math.cos(rad));
      return [e.id, { w, h }];
    }),
  );

  const solve = (k: number) => {
    const items = movable
      .map((e) => ({ e, cx: e.x * W, cy: e.y * H, bw: sizes.get(e.id)!.w * e.scale * k, bh: sizes.get(e.id)!.h * e.scale * k }))
      .sort((a, b) => a.cy - b.cy);
    for (let i = 1; i < items.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = items[j];
        const b = items[i];
        const ox = (a.bw + b.bw) / 2 - Math.abs(a.cx - b.cx);
        const oy = (a.bh + b.bh) / 2 - Math.abs(a.cy - b.cy);
        if (ox <= 0 || oy <= 0) continue;
        const ratio = (ox * oy) / Math.min(a.bw * a.bh, b.bw * b.bh);
        if (ratio < 0.12) continue;
        b.cy = a.cy + (a.bh + b.bh) / 2 + gap;
      }
    }
    const maxB = Math.max(...items.map((i) => i.cy + i.bh / 2));
    const minT = Math.min(...items.map((i) => i.cy - i.bh / 2));
    let shift = 0;
    if (maxB > bottom) shift = -Math.min(maxB - bottom, Math.max(0, minT - top));
    items.forEach((i) => (i.cy += shift));
    const fits = maxB + shift <= bottom + 1;
    return { items, fits };
  };

  let k = 1;
  let res = solve(k);
  // encolhe no máximo ~18% para caber (mais que isso fica pequeno demais)
  for (let t = 0; t < 3 && !res.fits; t++) {
    k *= 0.935;
    res = solve(k);
  }
  const byId = new Map(res.items.map((i) => [i.e.id, i]));
  return elements.map((e) => {
    const it = byId.get(e.id);
    if (!it) return e;
    const y = it.cy / H;
    const scale = e.scale * k;
    if (Math.abs(y - e.y) < 0.002 && Math.abs(scale - e.scale) < 0.001) return e;
    return { ...e, y, scale, moved: true };
  });
}

/** Monta a requisição para a IA com o que já está no editor. */
export function buildRequest(store: StoreType, description: string, season?: string): ComposeRequest {
  const { design, products } = useEditor.getState();
  const photos = useAssets.getState().photos;
  const count = design.collage ?? 1;
  const product = { ...store.sample, ...(products[store.id] ?? {}) };
  return {
    storeContext: store.aiContext,
    fields: store.fields.map((f) => ({ key: f.key, label: f.label })),
    product,
    description: description.trim() || undefined,
    templates: templatesFor(store).map((t) => ({ id: t.id, name: t.name, description: t.description })),
    format: design.format,
    season,
    presets: {
      badges: store.phrases.badges,
      ribbons: store.phrases.ribbons,
      ctas: store.phrases.ctas,
      headlines: store.phrases.headlines,
      chats: store.phrases.chats.map(([a, b]) => `${a} → ${b}`),
    },
    photoCount: photos.slice(0, count).filter(Boolean).length,
  };
}

/** Miniatura da primeira foto (para a IA que enxerga imagens). */
export async function photoThumb(): Promise<string | undefined> {
  const img = useAssets.getState().photoImgs[0];
  if (!img) return undefined;
  const max = 512;
  const r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * r);
  c.height = Math.round(img.height * r);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}

export async function requestPlan(req: ComposeRequest, store: StoreType): Promise<ComposePlan> {
  try {
    const res = await fetch("/api/compose", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
    const data = await res.json();
    if (res.ok && data.plan) return data.plan as ComposePlan;
    if (res.status === 401) throw new Error(data.error);
  } catch (e) {
    if ((e as Error).message?.includes("login")) throw e;
  }
  return fallbackPlan(req, store);
}

/** Aplica o plano: dados do produto, modelo, textos dos stickers, sticker extra e organização. */
export function applyPlan(plan: ComposePlan, store: StoreType) {
  const editor = useEditor.getState();
  if (plan.product && Object.keys(plan.product).length) {
    editor.resetProduct(store.id);
    // começa vazio (não mistura com o exemplo) e preenche com o que a IA entendeu
    for (const f of [...store.fields.map((x) => x.key), "preco", "precoAntigo", "parcelas", "valorParcela", "semJuros"]) {
      useEditor.getState().setProduct(store.id, f, plan.product[f] ?? "");
    }
  }
  const t = getTemplate(plan.templateId) ?? templatesFor(store)[0];
  useEditor.getState().applyTemplate(t, store);

  const d = useEditor.getState().design;
  const seasonal = d.skinId !== "padrao";
  // não repetir na lista o que já aparece no título/subtítulo
  const prod = productFor(useEditor.getState().products, store);
  const shown = [prod[store.titleKey], prod[store.subKey]].filter(Boolean).map((x) => x.toLowerCase().trim());
  plan = { ...plan, chips: plan.chips.filter((c) => !shown.includes(c.toLowerCase().trim())) };
  const kinds = new Set(d.elements.map((e) => e.kind));
  let elements: El[] = d.elements.map((el): El => {
    const keepSeason = el.role === "season" && seasonal;
    switch (el.kind) {
      case "badge":
        return keepSeason || !plan.badge ? el : { ...el, text: plan.badge, role: undefined, bind: undefined };
      case "ribbon":
        return keepSeason || !(plan.ribbon || plan.hook) ? el : { ...el, text: (plan.ribbon || plan.hook).toUpperCase(), role: undefined, bind: undefined };
      case "cta":
        return plan.cta ? { ...el, text: plan.cta, icon: el.style === "link" && plan.ctaIcon === "arrow" ? "link" : plan.ctaIcon, bind: undefined } : el;
      case "list":
        return plan.chips.length && (el.bind?.text === "{detalhes}" || !el.bind) ? { ...el, text: plan.chips.join("\n"), bind: undefined } : el;
      case "notify":
        return plan.notifyTitle ? { ...el, title: plan.notifyTitle, text: plan.notifyText || el.text, bind: el.bind?.app ? { app: el.bind.app } : undefined } : el;
      case "chat":
        return plan.chatAsk ? { ...el, ask: plan.chatAsk, reply: plan.chatReply || el.reply, bind: undefined } : el;
      case "stock":
        return { ...el, text: plan.stockText || el.text, percent: plan.stockPercent };
      case "countdown":
        return plan.countdownLabel ? { ...el, label: plan.countdownLabel } : el;
      default:
        return el;
    }
  });

  // sticker extra sugerido pela IA (só se o modelo tiver espaço livre)
  const roomy = d.layout === "cover" && d.elements.filter((e) => !e.fromSkin).length <= 4;
  if (plan.extra !== "none" && !kinds.has(plan.extra) && roomy) {
    const y = d.format === "story" ? 0.82 : 0.86;
    const pl = { x: 0.5, y, scale: d.format === "story" ? 0.82 : 0.68 };
    const extra: El =
      plan.extra === "notify"
        ? notify(defined({ title: plan.notifyTitle, text: plan.notifyText }), { ...pl, y: d.format === "story" ? 0.2 : 0.14 })
        : plan.extra === "chat"
          ? chat(defined({ ask: plan.chatAsk, reply: plan.chatReply }), pl)
          : plan.extra === "stock"
            ? stock(defined({ text: plan.stockText, percent: plan.stockPercent }), pl)
            : countdown(defined({ label: plan.countdownLabel }), pl);
    elements = [...elements, { ...extra, moved: true }];
  }

  useEditor.getState().setDesign({ elements }, false);
  const arranged = arrange(elements, stagePropsNow(store), d.format);
  useEditor.getState().setDesign({ elements: arranged }, false);
}

/** remove campos vazios (para os stickers manterem os textos padrão) */
function defined<T extends Record<string, unknown>>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as Partial<T>;
}

/** Props do palco lidas direto dos stores (fora de componentes React). */
function stagePropsNow(store: StoreType): StageProps {
  const design = useEditor.getState().design;
  const settings = useSettings.getState();
  const assets = useAssets.getState();
  const skin = getSkin(design.skinId);
  const vars = resolveVars(
    store,
    productFor(useEditor.getState().products, store),
    { storeName: settings.storeName, instagram: settings.instagram, whatsapp: settings.whatsapp, city: settings.city, pay: settings.installments },
    skin,
  );
  return {
    design,
    skin,
    palette: activePalette(design, skin, store, settings.brandPalette),
    vars,
    photos: assets.photoImgs,
    logo: assets.logoImg,
    images: assets.pngImgs,
    watermark: { opacity: settings.watermark.opacity, size: settings.watermark.size, position: settings.watermark.position },
  };
}
