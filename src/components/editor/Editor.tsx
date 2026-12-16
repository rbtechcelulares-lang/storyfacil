"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarHeart,
  Download,
  ImageIcon,
  LayoutTemplate,
  Loader2,
  Package,
  PlusSquare,
  Redo2,
  Settings,
  Share2,
  Undo2,
  Wand2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { Button, IconButton, Segmented } from "@/components/ui";
import { useArtAccess } from "@/lib/art/useArtAccess";
import { useUser } from "@/lib/auth-client";
import { getTemplate } from "@/lib/templates";
import { FORMATS, type FormatId } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useEditor } from "@/store/editor";
import { useSettings } from "@/store/settings";
import { AiComposeSheet } from "./AiComposeSheet";
import { CanvasBar } from "./CanvasBar";
import { canShareFiles, downloadDataURL, fileNameFor, renderDesign, shareDataURLs } from "./exporter";
import { AddPanel } from "./panels/AddPanel";
import { CaptionPanel } from "./panels/CaptionPanel";
import { Inspector } from "./panels/Inspector";
import { PhotoPanel } from "./panels/PhotoPanel";
import { ProductPanel } from "./panels/ProductPanel";
import { SkinsPanel } from "./panels/SkinsPanel";
import { TemplatesPanel } from "./panels/TemplatesPanel";
import { useDesignContext, useStageProps } from "./useDesign";
import { templatesFor } from "@/lib/templates";

const EditorCanvas = dynamic(() => import("./EditorCanvas"), { ssr: false });

type Tab = "modelos" | "produto" | "adicionar" | "datas" | "foto" | "legenda";

const TABS: { id: Tab; label: string; icon: typeof LayoutTemplate }[] = [
  { id: "modelos", label: "Modelos", icon: LayoutTemplate },
  { id: "produto", label: "Produto", icon: Package },
  { id: "adicionar", label: "Adicionar", icon: PlusSquare },
  { id: "datas", label: "Datas", icon: CalendarHeart },
  { id: "foto", label: "Foto", icon: ImageIcon },
  { id: "legenda", label: "Legenda IA", icon: Wand2 },
];

export default function Editor() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("modelos");
  const [expanded, setExpanded] = useState(false);
  const dragY = useRef(0);
  const [exportOpen, setExportOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { email } = useUser();
  const artAccess = useArtAccess(email);
  const initAssets = useAssets((s) => s.init);
  const storeType = useSettings((s) => s.storeType);
  const { store } = useDesignContext();
  const format = useEditor((s) => s.design.format);
  const templateId = useEditor((s) => s.design.templateId);
  const elementsCount = useEditor((s) => s.design.elements.length);
  const selectedId = useEditor((s) => s.selectedId);
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const { setFormat, undo, redo, applyTemplate, setDesign } = useEditor.getState();
  useEffect(() => {
    initAssets();
  }, [initAssets]);

  // primeira vez: escolher o tipo de loja
  useEffect(() => {
    if (!storeType) router.replace("/app/loja");
  }, [storeType, router]);

  // design vazio: aplica o primeiro modelo da loja
  useEffect(() => {
    if (!storeType) return;
    if (!templateId && elementsCount === 0) {
      const t = templatesFor(store)[0];
      if (t) {
        applyTemplate(t, store);
        setDesign({ watermark: useSettings.getState().watermark.defaultOn }, false);
      }
    } else if (templateId && !getTemplate(templateId)) {
      setDesign({ templateId: null }, false);
    }
  }, [storeType, templateId, elementsCount, store, applyTemplate, setDesign]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!storeType) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <LogoMark size={56} className="animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* barra superior */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200/80 bg-white/90 px-2 backdrop-blur sm:px-4">
        <Link href="/app" className="shrink-0">
          <span className="sm:hidden">
            <LogoMark size={34} />
          </span>
          <span className="hidden sm:inline-flex">
            <Logo size={32} />
          </span>
        </Link>
        <div className="mx-auto">
          <Segmented<FormatId>
            value={format}
            onChange={setFormat}
            options={(Object.keys(FORMATS) as FormatId[]).map((f) => ({ value: f, label: FORMATS[f].short }))}
          />
        </div>
        <IconButton label="Desfazer" onClick={undo} disabled={!canUndo}>
          <Undo2 size={19} />
        </IconButton>
        <IconButton label="Refazer" onClick={redo} disabled={!canRedo} className="hidden sm:inline-flex">
          <Redo2 size={19} />
        </IconButton>
        {artAccess.allowed && (
          <>
            <Link
              href="/gerador"
              aria-label="Gerador de Artes com IA"
              className="hidden h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-bold text-zinc-700 hover:bg-zinc-100 sm:inline-flex"
            >
              <Wand2 size={17} className="text-pink-600" /> Gerador IA
            </Link>
            <Link href="/gerador" aria-label="Gerador de Artes com IA" className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-pink-600 hover:bg-zinc-100 sm:hidden">
              <Wand2 size={19} />
            </Link>
          </>
        )}
        <Link href="/app/configuracoes" aria-label="Configurações" className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100">
          <Settings size={19} />
        </Link>
        <Button size="sm" onClick={() => setExportOpen(true)} className="px-3 sm:px-4">
          <Download size={16} /> <span className="hidden sm:inline">Salvar</span>
        </Button>
      </header>

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="canvas-bg relative flex min-h-0 flex-1 flex-col px-3 pb-2 pt-2.5 sm:p-6">
          <div className="min-h-0 flex-1">
            <EditorCanvas />
          </div>
          <CanvasBar onAi={() => setAiOpen(true)} />
          {toast && (
            <div className="pointer-events-none absolute left-1/2 top-3 z-30 w-[min(92%,420px)] -translate-x-1/2 rounded-2xl bg-zinc-900/90 px-4 py-3 text-center text-[13px] font-semibold text-white shadow-xl">
              {toast}
            </div>
          )}
        </section>

        <aside
          className={clsx(
            "relative z-10 flex shrink-0 flex-col rounded-t-[22px] border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.06)] transition-[height] duration-300 ease-out lg:h-auto lg:w-[420px] lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none",
            expanded ? "h-[74dvh]" : "h-[38dvh]",
          )}
        >
          {/* puxador: toque ou arraste para expandir/recolher o painel no celular */}
          <button
            className="flex h-5 w-full shrink-0 items-center justify-center lg:hidden"
            aria-label={expanded ? "Recolher painel" : "Expandir painel"}
            onClick={() => setExpanded((v) => !v)}
            onTouchStart={(e) => (dragY.current = e.touches[0].clientY)}
            onTouchEnd={(e) => {
              const dy = e.changedTouches[0].clientY - dragY.current;
              if (dy < -25) setExpanded(true);
              else if (dy > 25) setExpanded(false);
            }}
          >
            <span className="h-1.5 w-10 rounded-full bg-zinc-300" />
          </button>
          {selectedId ? (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <Inspector />
            </div>
          ) : (
            <>
              <nav className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-zinc-100 px-2 lg:pt-2">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={clsx(
                      "flex shrink-0 items-center gap-1.5 rounded-t-xl border-b-2 px-3 pb-2.5 pt-1.5 text-[13px] font-bold transition",
                      tab === t.id ? "border-pink-500 text-zinc-900" : "border-transparent text-zinc-400 hover:text-zinc-700",
                    )}
                  >
                    <t.icon size={16} />
                    {t.label}
                  </button>
                ))}
              </nav>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {tab === "modelos" && <TemplatesPanel onApplied={() => setExpanded(false)} />}
                {tab === "produto" && <ProductPanel />}
                {tab === "adicionar" && <AddPanel />}
                {tab === "datas" && <SkinsPanel />}
                {tab === "foto" && <PhotoPanel />}
                {tab === "legenda" && <CaptionPanel />}
              </div>
            </>
          )}
        </aside>
      </main>

      {aiOpen && <AiComposeSheet onClose={() => setAiOpen(false)} onDone={setToast} />}
      {exportOpen && <ExportSheet onClose={() => setExportOpen(false)} onCaption={() => { setExportOpen(false); setTab("legenda"); useEditor.getState().select(null); }} />}
    </div>
  );
}

function ExportSheet({ onClose, onCaption }: { onClose: () => void; onCaption: () => void }) {
  const stageProps = useStageProps();
  const format = useEditor((s) => s.design.format);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mime, setMime] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const mobile = canShareFiles();

  useEffect(() => {
    let alive = true;
    renderDesign(stageProps, { format, width: 540, mime: "image/jpeg", quality: 0.85 }).then((d) => alive && setPreview(d));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = async (formats: FormatId[], key: string) => {
    setBusy(key);
    try {
      const ext = mime === "image/png" ? "png" : "jpg";
      const items = [];
      for (const f of formats) {
        const dataURL = await renderDesign(stageProps, { format: f, mime });
        items.push({ dataURL, name: fileNameFor(f, ext) });
      }
      const shared = mobile ? await shareDataURLs(items) : false;
      if (!shared) items.forEach((i) => downloadDataURL(i.dataURL, i.name));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Salvar sua arte</h2>
          <IconButton label="Fechar" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        <div className="flex gap-4">
          <div className="w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-100 shadow-inner" style={{ aspectRatio: `${FORMATS[format].w} / ${FORMATS[format].h}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview ? <img src={preview} alt="Prévia" className="h-full w-full object-cover" /> : <div className="h-full w-full animate-pulse bg-zinc-200" />}
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-[13px] text-zinc-500">Alta qualidade (1080px), pronta para o Instagram.</p>
            <Segmented
              value={mime}
              onChange={setMime}
              options={[
                { value: "image/jpeg", label: "JPG" },
                { value: "image/png", label: "PNG" },
              ]}
            />
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <Button className="w-full" size="lg" disabled={!!busy} onClick={() => run([format], "one")}>
            {busy === "one" ? <Loader2 className="animate-spin" size={18} /> : mobile ? <Share2 size={18} /> : <Download size={18} />}
            {mobile ? "Compartilhar / salvar" : "Baixar"} {FORMATS[format].label}
          </Button>
          <Button className="w-full" variant="dark" disabled={!!busy} onClick={() => run(["story", "post"], "both")}>
            {busy === "both" ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
            Salvar Story + Post de uma vez
          </Button>
          <Button className="w-full" variant="soft" onClick={onCaption}>
            <Wand2 size={16} /> Gerar legenda com IA para o post
          </Button>
        </div>
      </div>
    </div>
  );
}
