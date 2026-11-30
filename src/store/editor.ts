"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emoji, slotFor, uid } from "@/lib/elements";
import { getSkin } from "@/lib/skins";
import type { StoreType } from "@/lib/stores";
import { TEMPLATES, type Template } from "@/lib/templates";
import type { Design, El, FormatId, ProductData, StoreTypeId } from "@/lib/types";

const HISTORY_LIMIT = 60;

export function emptyDesign(): Design {
  return {
    format: "story",
    templateId: null,
    skinId: "padrao",
    paletteIndex: 0,
    useBrandPalette: false,
    layout: "cover",
    bg: "dark",
    shade: 0.35,
    photo: { src: null, zoom: 1, dx: 0, dy: 0 },
    watermark: true,
    elements: [],
  };
}

/** Campos de texto que podem estar ligados ao produto. */
const TEXT_FIELDS = ["text", "label", "oldPrice", "price", "installments", "title", "app", "ask", "reply", "time", "question", "a", "b", "placeholder"];

type EditorState = {
  design: Design;
  decorOn: boolean;
  products: Partial<Record<StoreTypeId, ProductData>>;
  selectedId: string | null;
  editTick: number;
  past: Design[];
  future: Design[];

  select: (id: string | null) => void;
  /** pede para o painel focar o texto do elemento */
  requestEdit: (id: string) => void;
  setDesign: (patch: Partial<Design>, history?: boolean) => void;
  updateEl: (id: string, patch: Partial<El>, history?: boolean) => void;
  addEl: (el: El) => void;
  removeEl: (id: string) => void;
  duplicateEl: (id: string) => void;
  moveLayer: (id: string, dir: "up" | "down" | "top" | "bottom") => void;
  applyTemplate: (t: Template, store: StoreType) => void;
  setFormat: (f: FormatId) => void;
  applySkin: (skinId: string) => void;
  setDecor: (on: boolean) => void;
  setProduct: (store: StoreTypeId, key: string, value: string) => void;
  resetProduct: (store: StoreTypeId) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
};

/** o modelo anterior era de colagem? (ao sair dele volta para foto única) */
function getTemplateCollage(id: string) {
  return TEMPLATES.find((t) => t.id === id)?.collage;
}

function reposition(elements: El[], format: FormatId): El[] {
  return elements.map((el) => {
    if (!el.slot || el.moved) return el;
    const [x, y, scale] = slotFor(el.slot, format);
    return { ...el, x, y, scale };
  });
}

function decorFor(skinId: string): El[] {
  const skin = getSkin(skinId);
  return skin.decor.map(([char, x, y, s]) => ({ ...emoji(char, { x, y, scale: s }), fromSkin: true }));
}

export const useEditor = create<EditorState>()(
  persist(
    (set, get) => {
      /** aplica uma mudança no design guardando o histórico */
      const commit = (next: Design, history = true) => {
        const { design, past } = get();
        set({
          design: next,
          past: history ? [...past, design].slice(-HISTORY_LIMIT) : past,
          future: history ? [] : get().future,
        });
      };

      return {
        design: emptyDesign(),
        decorOn: true,
        products: {},
        selectedId: null,
        editTick: 0,
        past: [],
        future: [],

        select: (id) => set({ selectedId: id }),
        requestEdit: (id) => set({ selectedId: id, editTick: get().editTick + 1 }),

        setDesign: (patch, history = true) => commit({ ...get().design, ...patch }, history),

        updateEl: (id, patch, history = true) => {
          const d = get().design;
          const elements = d.elements.map((el) => {
            if (el.id !== id) return el;
            const next = { ...el, ...patch } as El;
            // editar um texto manualmente desliga o vínculo com o produto
            const edited = Object.keys(patch).filter((k) => TEXT_FIELDS.includes(k));
            if (edited.length && next.bind) {
              const bind = { ...next.bind };
              edited.forEach((k) => delete bind[k]);
              next.bind = Object.keys(bind).length ? bind : undefined;
            }
            if (edited.includes("text") && next.role === "season") next.role = undefined;
            return next;
          });
          commit({ ...d, elements }, history);
        },

        addEl: (el) => {
          const d = get().design;
          commit({ ...d, elements: [...d.elements, el] });
          set({ selectedId: el.id });
        },

        removeEl: (id) => {
          const d = get().design;
          commit({ ...d, elements: d.elements.filter((e) => e.id !== id) });
          set({ selectedId: null });
        },

        duplicateEl: (id) => {
          const d = get().design;
          const el = d.elements.find((e) => e.id === id);
          if (!el) return;
          const copy = { ...el, id: uid(), x: Math.min(0.92, el.x + 0.04), y: Math.min(0.92, el.y + 0.03), moved: true } as El;
          commit({ ...d, elements: [...d.elements, copy] });
          set({ selectedId: copy.id });
        },

        moveLayer: (id, dir) => {
          const d = get().design;
          const i = d.elements.findIndex((e) => e.id === id);
          if (i < 0) return;
          const arr = [...d.elements];
          const [el] = arr.splice(i, 1);
          const j = dir === "top" ? arr.length : dir === "bottom" ? 0 : dir === "up" ? Math.min(arr.length, i + 1) : Math.max(0, i - 1);
          arr.splice(j, 0, el);
          commit({ ...d, elements: arr });
        },

        applyTemplate: (t, store) => {
          const d = get().design;
          const skin = getSkin(d.skinId);
          const els = reposition(t.build(store), d.format);
          const decor = get().decorOn && skin.id !== "padrao" ? reposition(decorFor(skin.id), d.format) : [];
          commit({
            ...d,
            templateId: t.id,
            layout: t.layout,
            frame: t.frame,
            bg: skin.id === "padrao" ? t.bg : skin.bg === "dark" || t.bg !== "light" ? skin.bg : t.bg,
            shade: t.shade,
            // modelos de colagem definem quantas fotos; os demais mantêm a escolha do usuário
            collage: t.collage ?? (d.templateId && getTemplateCollage(d.templateId) ? 1 : d.collage),
            elements: [...els, ...decor],
          });
          set({ selectedId: null });
        },

        setFormat: (f) => {
          const d = get().design;
          commit({ ...d, format: f, elements: reposition(d.elements, f) });
        },

        applySkin: (skinId) => {
          const d = get().design;
          const skin = getSkin(skinId);
          const kept = d.elements.filter((e) => !e.fromSkin);
          const decor = get().decorOn && skin.id !== "padrao" ? decorFor(skinId) : [];
          commit({
            ...d,
            skinId,
            paletteIndex: 0,
            bg: d.layout === "cover" ? d.bg : skin.id === "padrao" ? d.bg : skin.bg,
            elements: [...kept, ...decor],
          });
        },

        setDecor: (on) => {
          const d = get().design;
          const kept = d.elements.filter((e) => !e.fromSkin);
          set({ decorOn: on });
          commit({ ...d, elements: on ? [...kept, ...decorFor(d.skinId)] : kept });
        },

        setProduct: (store, key, value) => {
          const products = get().products;
          set({ products: { ...products, [store]: { ...(products[store] ?? {}), [key]: value } } });
        },

        resetProduct: (store) => {
          const products = { ...get().products };
          delete products[store];
          set({ products });
        },

        clear: () => {
          const d = get().design;
          commit({ ...d, elements: [], templateId: null });
          set({ selectedId: null });
        },

        undo: () => {
          const { past, design, future } = get();
          if (!past.length) return;
          set({ design: past[past.length - 1], past: past.slice(0, -1), future: [design, ...future].slice(0, HISTORY_LIMIT), selectedId: null });
        },

        redo: () => {
          const { past, design, future } = get();
          if (!future.length) return;
          set({ design: future[0], future: future.slice(1), past: [...past, design].slice(-HISTORY_LIMIT), selectedId: null });
        },
      };
    },
    {
      name: "easypost-editor",
      version: 1,
      partialize: (s) => ({ design: s.design, products: s.products, decorOn: s.decorOn }),
    },
  ),
);

/** Dados do produto do tipo de loja (com exemplo preenchido por padrão). */
export function productFor(products: Partial<Record<StoreTypeId, ProductData>>, store: StoreType): ProductData {
  return { ...store.sample, ...(products[store.id] ?? {}) };
}
