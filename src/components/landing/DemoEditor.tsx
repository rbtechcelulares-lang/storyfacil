"use client";

import clsx from "clsx";
import { Camera, Check, Download, Hand, Loader2, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DesignStage } from "@/components/editor/DesignStage";
import { downloadDataURL, renderDesign, shareDataURLs, canShareFiles } from "@/components/editor/exporter";
import { useFontsReady } from "@/components/editor/useDesign";
import { slotFor } from "@/lib/elements";
import { fileToDataURL } from "@/lib/image";
import { getSkin } from "@/lib/skins";
import { STORE_LIST, getStore } from "@/lib/stores";
import { templatesFor } from "@/lib/templates";
import type { Design, El, ProductData, StoreTypeId } from "@/lib/types";
import { resolveVars } from "@/lib/vars";
import { CHECKOUT_URL, PRICE } from "@/lib/supabase/config";

const skin = getSkin("padrao");

/** Foto de exemplo do nicho (public/demo/<loja>.jpg); se faltar, desenha uma com o emoji. */
function sampleImage(storeId: StoreTypeId, emoji: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => emojiImage(emoji).then(resolve);
    img.src = `/demo/${storeId}.jpg`;
  });
}

function emojiImage(emoji: string): Promise<HTMLImageElement> {
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 1600;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(450, 620, 80, 450, 800, 1100);
  grad.addColorStop(0, "#F6F2EC");
  grad.addColorStop(0.6, "#DDD5CA");
  grad.addColorStop(1, "#A79E92");
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(0,0,0,0.22)";
  g.filter = "blur(28px)";
  g.beginPath();
  g.ellipse(450, 1080, 260, 50, 0, 0, Math.PI * 2);
  g.fill();
  g.filter = "none";
  g.font = '520px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(emoji, 450, 760);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = c.toDataURL("image/jpeg", 0.9);
  });
}

function buildElements(storeId: StoreTypeId, tplId: string): El[] {
  const store = getStore(storeId);
  const t = templatesFor(store).find((x) => x.id === tplId) ?? templatesFor(store)[0];
  return t.build(store).map((el) => {
    const [x, y, scale] = el.slot ? slotFor(el.slot, "story") : [el.x, el.y, el.scale];
    return { ...el, x, y, scale };
  });
}

/** Mini editor da página de vendas: escolhe a loja, a foto, o modelo e pronto. */
export default function DemoEditor() {
  const fontsReady = useFontsReady();
  const [storeId, setStoreId] = useState<StoreTypeId>("iphone");
  const store = getStore(storeId);
  const hot = useMemo(
    () =>
      store.featured
        .map((id) => templatesFor(store).find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => !!t && !t.collage)
        .slice(0, 5),
    [store],
  );
  const [tplId, setTplId] = useState(hot[0].id);
  const [elements, setElements] = useState<El[]>(() => buildElements("iphone", hot[0].id));
  const [product, setProduct] = useState<ProductData>(store.sample);
  const [userPhoto, setUserPhoto] = useState<HTMLImageElement | null>(null);
  const [sample, setSample] = useState<HTMLImageElement | null>(null);
  const [photoView, setPhotoView] = useState({ zoom: 1, dx: 0, dy: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let alive = true;
    sampleImage(store.id, store.emoji).then((img) => alive && setSample(img));
    return () => {
      alive = false;
    };
  }, [store.id, store.emoji]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.min(340, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pickStore = (id: StoreTypeId) => {
    const s = getStore(id);
    const first = s.featured.map((x) => templatesFor(s).find((t) => t.id === x)).find((t) => t && !t.collage) ?? templatesFor(s)[0];
    setStoreId(id);
    setTplId(first.id);
    setElements(buildElements(id, first.id));
    setProduct(s.sample);
    setSelected(null);
  };

  const pickTemplate = (id: string) => {
    setTplId(id);
    setElements(buildElements(storeId, id));
    setSelected(null);
  };

  const t = templatesFor(store).find((x) => x.id === tplId) ?? hot[0];
  const design: Design = {
    format: "story",
    templateId: t.id,
    skinId: "padrao",
    paletteIndex: 0,
    useBrandPalette: false,
    layout: t.layout,
    frame: t.frame,
    bg: t.bg,
    shade: t.shade,
    // fotos de exemplo têm o produto em cima: alinha pelo topo nos quadros menores
    photo: { src: "demo", ...(userPhoto ? photoView : { zoom: 1, dx: 0, dy: 1 }) },
    collage: 1,
    watermark: false,
    elements,
  };
  const vars = resolveVars(store, product, { storeName: "Sua Loja" }, skin);
  const stageProps = {
    design,
    skin,
    palette: store.palette,
    vars,
    photos: [userPhoto ?? sample],
    logo: null,
    images: {},
    watermark: { opacity: 0.14, size: 1, position: "center" as const },
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    const { src } = await fileToDataURL(file, 1600, "image/jpeg");
    const img = new Image();
    img.onload = () => {
      setUserPhoto(img);
      setPhotoView({ zoom: 1, dx: 0, dy: 0 });
    };
    img.src = src;
  };

  const download = async () => {
    setBusy(true);
    try {
      const url = await renderDesign(stageProps, { format: "story", mime: "image/jpeg", quality: 0.9 });
      // marquinha "feito com EasyPost" no teste
      const img = await new Promise<HTMLImageElement>((r) => {
        const i = new Image();
        i.onload = () => r(i);
        i.src = url;
      });
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const label = "feito com EasyPost · teste grátis";
      g.font = '700 30px "Inter", sans-serif';
      const w = g.measureText(label).width + 48;
      g.fillStyle = "rgba(0,0,0,0.55)";
      g.beginPath();
      g.roundRect((c.width - w) / 2, c.height - 120, w, 56, 28);
      g.fill();
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, c.width / 2, c.height - 92);
      const final = c.toDataURL("image/jpeg", 0.9);
      const name = "meu-story-easypost.jpg";
      const shared = canShareFiles() ? await shareDataURLs([{ dataURL: final, name }]) : false;
      if (!shared) downloadDataURL(final, name);
    } finally {
      setBusy(false);
    }
  };

  const titleField = store.fields.find((f) => f.key === store.titleKey)!;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      {/* 1. loja (no celular vem antes da prévia) */}
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <div>
          <Step n={1} title="Qual é a sua loja?" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STORE_LIST.map((s) => (
              <button
                key={s.id}
                onClick={() => pickStore(s.id)}
                className={clsx(
                  "flex items-center gap-2 rounded-2xl border bg-white px-3 py-3 text-left text-[13px] font-bold transition active:scale-[0.97]",
                  storeId === s.id ? "ring-brand border-transparent text-zinc-900" : "border-zinc-200 text-zinc-700",
                )}
              >
                <span className="text-xl">{s.emoji}</span>
                <span className="leading-tight">{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2 e 3. foto, produto e modelo */}
      <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-2">
        <div>
          <Step n={2} title="Sua foto e o seu produto" />
          <div className="grid gap-3 sm:grid-cols-[auto_1fr_1fr]">
            <label className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 text-[14px] font-bold text-white active:scale-[0.98]">
              <Camera size={18} /> {userPhoto ? "Trocar foto" : "Usar minha foto"}
              <input type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <input
              value={product[store.titleKey] ?? ""}
              onChange={(e) => setProduct({ ...product, [store.titleKey]: e.target.value })}
              placeholder={titleField.placeholder}
              aria-label={titleField.label}
              className="h-12 rounded-xl border border-zinc-200 bg-white px-3 text-[15px] outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
            />
            <input
              value={product.preco ?? ""}
              inputMode="decimal"
              onChange={(e) => setProduct({ ...product, preco: e.target.value })}
              placeholder="Preço (ex: 2.499)"
              aria-label="Preço"
              className="h-12 rounded-xl border border-zinc-200 bg-white px-3 text-[15px] outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
            />
          </div>
        </div>

        <div>
          <Step n={3} title="Escolha um modelo em alta" />
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {hot.map((h) => (
              <button
                key={h.id}
                onClick={() => pickTemplate(h.id)}
                className={clsx(
                  "h-10 shrink-0 rounded-full border px-4 text-[13px] font-bold transition active:scale-95",
                  tplId === h.id ? "border-transparent bg-zinc-900 text-white" : "border-zinc-200 bg-white text-zinc-700",
                )}
              >
                {h.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[13px] text-zinc-500">No app completo são {templatesFor(store).length} modelos para {store.name.toLowerCase()}, colagens, datas comemorativas e IA.</p>
        </div>

        <div className="hidden gap-3 lg:flex">
          <DownloadButton busy={busy} onClick={download} />
          <BuyButton />
        </div>
      </div>

      {/* prévia */}
      <div className="row-start-2 min-w-0 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div ref={box} className="mx-auto w-full max-w-[300px] sm:max-w-[340px]">
          <div className="relative rounded-[34px] bg-zinc-900 p-2 shadow-2xl shadow-black/30">
            <div className="overflow-hidden rounded-[27px]" style={{ touchAction: "none", minHeight: width ? undefined : 480 }}>
              {fontsReady && width > 0 && (sample || userPhoto) ? (
                <DesignStage
                  {...stageProps}
                  format="story"
                  displayWidth={width - 16}
                  interactive
                  selectedId={selected}
                  fontsKey={1}
                  onSelect={setSelected}
                  onElementChange={(id, patch) => setElements((els) => els.map((e) => (e.id === id ? ({ ...e, ...patch } as El) : e)))}
                  onCellChange={(_, patch) => setPhotoView((v) => ({ ...v, ...patch }))}
                  onEmptyPhotoClick={() => {}}
                />
              ) : (
                <div className="flex aspect-[9/16] items-center justify-center bg-zinc-800">
                  <Loader2 className="animate-spin text-white/60" />
                </div>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 text-[12.5px] font-semibold text-zinc-500">
            {selected ? (
              <>
                <button
                  onClick={() => {
                    setElements((els) => els.filter((e) => e.id !== selected));
                    setSelected(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-red-600"
                >
                  <Trash2 size={14} /> Remover
                </button>
                <button onClick={() => setSelected(null)} className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1.5 text-white">
                  <Check size={14} /> Pronto
                </button>
              </>
            ) : (
              <>
                <Hand size={15} /> Arraste, aumente e gire os stickers
              </>
            )}
          </div>
        </div>
        <div className="mt-5 grid gap-2 lg:hidden">
          <DownloadButton busy={busy} onClick={download} />
          <BuyButton />
        </div>
      </div>
    </div>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="bg-brand flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-extrabold text-white">{n}</span>
      <h3 className="text-[17px] font-extrabold text-zinc-900">{title}</h3>
    </div>
  );
}

function DownloadButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-5 text-[15px] font-bold text-zinc-800 active:scale-[0.98] disabled:opacity-60"
    >
      {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} Baixar meu teste
    </button>
  );
}

function BuyButton() {
  return (
    <a
      href={CHECKOUT_URL || "#oferta"}
      className="bg-brand inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-extrabold text-white shadow-lg shadow-pink-500/30 active:scale-[0.98]"
    >
      Quero o app completo · {PRICE}
    </a>
  );
}
