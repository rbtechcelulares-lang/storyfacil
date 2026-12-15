"use client";

import clsx from "clsx";
import { del, get, set as idbSet } from "idb-keyval";
import { ArrowUp, Download, ImagePlus, LayoutTemplate, Loader2, Plus, RotateCcw, Sparkles, Trash2, Wand2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { fileToDataURL } from "@/lib/image";
import { finalizeSvg, rasterize, saveImage, svgToBlobUrl, thumbFromDataUrl } from "@/lib/art/render";
import { ART_ERROR_MARK, ART_SIZES, detectFormat, extractSvg, type ArtFormat, type ArtRequest } from "@/lib/art/shared";
import { upcomingSkins } from "@/lib/skins";
import { COMMERCIAL_FIELDS } from "@/lib/stores";
import { resolveVars } from "@/lib/vars";
import { getSkin } from "@/lib/skins";
import { productFor, useEditor } from "@/store/editor";
import { getStore } from "@/lib/stores";
import type { StoreTypeId } from "@/lib/types";
import { useAssets } from "@/store/assets";
import { useSettings } from "@/store/settings";

type Version = { id: string; prompt: string; svg: string; format: ArtFormat; at: number };

const HISTORY_KEY = "ep:art-history";
const PHOTOS_KEY = "ep:art-photos";
const MAX_PHOTOS = 4;

const EXAMPLES: Record<StoreTypeId, string[]> = {
  iphone: [
    "Story de Black Friday do iPhone 15 Pro 256GB por R$ 5.999 em 12x, fundo preto com detalhes dourados",
    "Post premium de iPhone seminovo com bateria 100% e garantia de 1 ano, estilo minimalista",
    "Story 'aceitamos seu iPhone usado na troca' com visual moderno e chamativo",
  ],
  xiaomi: [
    "Story do Redmi Note 13 Pro por R$ 1.899 em 10x sem juros, versão global, fundo laranja vibrante",
    "Post comparando Poco X6 e Redmi Note 13, estilo tecnológico",
  ],
  celulares: [
    "Story de oferta relâmpago do Galaxy A55 por R$ 2.199 com contagem regressiva",
    "Post 'celulares com garantia e entrega no mesmo dia', visual clean azul",
  ],
  assistencia: [
    "Story de troca de tela do iPhone 13 por R$ 449, pronta em 1 hora, estilo técnico moderno azul",
    "Post 'seu celular caiu na água? traga hoje' com visual urgente",
  ],
  roupas: [
    "Story de nova coleção de verão em tons terrosos com a chamada 'Leve 3, pague 2'",
    "Post elegante do vestido midi de linho por R$ 189,90, estética editorial",
  ],
  oculos: [
    "Story de óculos de sol aviador com proteção UV400 por R$ 459, clima de verão",
    "Post 'exame de vista grátis na compra das lentes', visual limpo e confiável",
  ],
  perfumes: [
    "Story de perfume importado com notas de bergamota e âmbar, estética luxuosa preta e dourada",
    "Post de decants 5ml por R$ 39 e 10ml por R$ 69, visual sofisticado",
  ],
};

const uid = () => Math.random().toString(36).slice(2, 10);

type Quick = { label: string; prompt: string };

/** Atalhos de um toque: próximas datas comemorativas + pedidos do dia a dia. */
function quickCommands(): Quick[] {
  const now = new Date();
  const out: Quick[] = [];
  const m = now.getMonth();
  const d = now.getDate();
  const seasonal = upcomingSkins(now)
    .filter((u) => u.days <= 45)
    .map((u) => ({
      label: `${u.skin.emoji} ${u.skin.name}`,
      prompt:
        u.skin.id === "natal"
          ? "Crie uma arte de Natal para post no Instagram da loja, com uma mensagem de boas festas para os clientes"
          : `Crie uma arte de ${u.skin.name} para post no Instagram da loja`,
    }));
  out.push(...seasonal);
  // Ano Novo: de dezembro até 5 de janeiro
  if (m === 11 || (m === 0 && d <= 5)) {
    const year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
    out.splice(Math.min(1, out.length), 0, {
      label: "🎆 Ano Novo",
      prompt: `Crie uma arte de Feliz ${year} para post no Instagram da loja, agradecendo os clientes pelo ano`,
    });
  }
  out.push(
    { label: "📢 Promoção da semana", prompt: "Crie um story de promoção da semana com o produto em destaque, preço e parcelamento" },
    { label: "✨ Chegaram novidades", prompt: "Crie um story anunciando que chegaram novidades na loja, chamando para o direct" },
    { label: "💖 Obrigado, clientes", prompt: "Crie um post de agradecimento aos clientes da loja" },
    { label: "🕘 Horário da loja", prompt: "Crie um post com o horário de funcionamento: segunda a sexta das 9h às 19h e sábado das 9h às 14h" },
  );
  return out;
}

export function ArtGenerator() {
  const settings = useSettings();
  const store = getStore(settings.storeType);
  const logo = useAssets((s) => s.logoSrc);
  const initAssets = useAssets((s) => s.init);

  const [format, setFormat] = useState<ArtFormat>("story");
  const [prompt, setPrompt] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [useLogo, setUseLogo] = useState(true);
  const [versions, setVersions] = useState<Version[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const [busy, setBusy] = useState<null | "thinking" | "drawing">(null);
  const [chars, setChars] = useState(0);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const active = versions.find((v) => v.id === activeId) ?? null;
  const [quick] = useState(quickCommands);
  const editing = !!active && !fresh;

  // carrega histórico e fotos salvas neste aparelho
  useEffect(() => {
    initAssets();
    (async () => {
      try {
        const [h, p] = await Promise.all([get<Version[]>(HISTORY_KEY), get<string[]>(PHOTOS_KEY)]);
        if (h?.length) {
          setVersions(h);
          setActiveId(h[0].id);
          setFormat(h[0].format);
        }
        if (p?.length) setPhotos(p);
      } catch {}
    })();
  }, [initAssets]);

  // prévia da arte ativa
  useEffect(() => {
    if (!active) return;
    let url: string | null = null;
    let alive = true;
    finalizeSvg(active.svg, photos, useLogo ? logo : null).then((svg) => {
      if (!alive) return;
      url = svgToBlobUrl(svg);
      setPreview(url);
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [active, photos, logo, useLogo]);

  const persist = (list: Version[]) => {
    idbSet(HISTORY_KEY, list.slice(0, 12)).catch(() => {});
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const loaded = await Promise.all(Array.from(files).slice(0, Math.max(0, room)).map((f) => fileToDataURL(f, 1600, "image/jpeg")));
    const next = [...photos, ...loaded.map((l) => l.src)];
    setPhotos(next);
    idbSet(PHOTOS_KEY, next).catch(() => {});
  };

  const removePhoto = (i: number) => {
    const next = photos.filter((_, k) => k !== i);
    setPhotos(next);
    if (next.length) idbSet(PHOTOS_KEY, next).catch(() => {});
    else del(PHOTOS_KEY).catch(() => {});
  };

  const generate = async (text?: string) => {
    const p = (text ?? prompt).trim();
    if (!p || busy) return;
    // "post", "story", "quadrado" no texto escolhem o formato sozinhos
    const detected = editing ? null : detectFormat(p);
    const fmtToUse: ArtFormat = editing ? active!.format : (detected ?? format);
    if (detected) setFormat(detected);
    setError("");
    setBusy("thinking");
    setChars(0);
    try {
      const thumbs = await Promise.all(photos.map((ph) => thumbFromDataUrl(ph, 640)));
      const body: ArtRequest = {
        prompt: p,
        format: fmtToUse,
        today: new Date().toLocaleDateString("pt-BR"),
        product: productFacts(),
        currentSvg: editing ? active!.svg : undefined,
        photos: thumbs,
        hasLogo: useLogo && !!logo,
        store: {
          type: store.name,
          context: store.aiContext,
          name: settings.storeName || undefined,
          instagram: settings.instagram ? `@${settings.instagram.replace(/^@/, "")}` : undefined,
          whatsapp: settings.whatsapp || undefined,
          city: settings.city || undefined,
        },
        brand: settings.brandPalette
          ? { primary: settings.brandPalette.primary, secondary: settings.brandPalette.secondary, accent: settings.brandPalette.accent }
          : null,
      };
      const res = await fetch("/api/art", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Não foi possível gerar agora.");
      }
      setRemaining(res.headers.get("X-Art-Remaining"));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let out = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        out += dec.decode(value, { stream: true });
        if (out.length) setBusy("drawing");
        setChars(out.length);
      }
      const errAt = out.indexOf(ART_ERROR_MARK);
      if (errAt >= 0) throw new Error(out.slice(errAt + ART_ERROR_MARK.length).trim());
      const svg = extractSvg(out);
      if (!svg) throw new Error("A IA não devolveu uma arte válida. Tente de novo.");
      const v: Version = { id: uid(), prompt: p, svg, format: body.format, at: Date.now() };
      const list = [v, ...versions].slice(0, 12);
      setVersions(list);
      setActiveId(v.id);
      setFresh(false);
      setPrompt("");
      persist(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  /** dados do produto que está no editor (com rótulos que a IA entende) */
  const productFacts = () => {
    const data = productFor(useEditor.getState().products, store);
    const vars = resolveVars(store, data, { storeName: settings.storeName, pay: settings.installments }, getSkin("padrao"));
    const out: Record<string, string> = {};
    for (const f of store.fields) if (data[f.key]) out[f.label] = data[f.key];
    if (vars.preco) out[COMMERCIAL_FIELDS[0].label] = vars.preco;
    if (vars.precoAntigo) out["Preço antigo"] = vars.precoAntigo;
    if (vars.parcelasCurto) out["Parcelamento"] = vars.parcelasCurto + (vars.jurosTxt === "SEM JUROS" ? " sem juros" : "");
    return out;
  };

  const download = async () => {
    if (!active) return;
    setSaving(true);
    try {
      const { w, h } = ART_SIZES[active.format];
      const svg = await finalizeSvg(active.svg, photos, useLogo ? logo : null);
      const png = await rasterize(svg, w, h, "image/png");
      await saveImage(png, `easypost-arte-${active.format}-${Date.now()}.png`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const removeVersion = (id: string) => {
    const list = versions.filter((v) => v.id !== id);
    setVersions(list);
    persist(list);
    if (activeId === id) setActiveId(list[0]?.id ?? null);
  };

  const fmt = editing ? active!.format : format;
  const { w, h } = ART_SIZES[fmt];
  const progress = Math.min(96, Math.round((chars / 14000) * 100));

  return (
    <div className="flex h-dvh flex-col bg-[var(--bg)]">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200/80 bg-white/90 px-3 backdrop-blur">
        <Link href="/app" className="flex items-center gap-2">
          <LogoMark size={32} />
        </Link>
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold leading-tight">Gerador de Artes</div>
          <div className="text-[11px] text-zinc-500">com IA do Claude · {store.name}</div>
        </div>
        <Link href="/app" className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-bold text-zinc-700 hover:bg-zinc-100">
          <LayoutTemplate size={16} /> Editor
        </Link>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-5">
          {/* prévia */}
          {busy ? (
            <div
              className="relative w-full max-w-[340px] overflow-hidden rounded-[26px] bg-zinc-900 shadow-2xl"
              style={{ aspectRatio: `${w} / ${h}`, maxHeight: "58dvh" }}
            >
              <div className="bg-brand absolute inset-0 animate-pulse opacity-30" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
                <Sparkles className="animate-spin [animation-duration:3s]" size={34} />
                <div className="text-[16px] font-extrabold">{busy === "thinking" ? "Pensando na composição…" : "Desenhando sua arte…"}</div>
                <div className="h-2 w-40 overflow-hidden rounded-full bg-white/20">
                  <div className="bg-brand h-full rounded-full transition-all" style={{ width: `${busy === "thinking" ? 8 : progress}%` }} />
                </div>
                <div className="text-[12px] text-white/70">leva de 20 a 60 segundos</div>
              </div>
            </div>
          ) : preview && active ? (
            <div className="w-full max-w-[340px]">
              <div className="overflow-hidden rounded-[26px] bg-zinc-100 shadow-2xl ring-1 ring-black/5" style={{ aspectRatio: `${ART_SIZES[active.format].w} / ${ART_SIZES[active.format].h}`, maxHeight: "58dvh" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt={active.prompt} className="h-full w-full object-contain" />
              </div>
              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  onClick={download}
                  disabled={saving}
                  className="bg-brand inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-extrabold text-white shadow-lg shadow-pink-500/25 active:scale-95 disabled:opacity-60"
                >
                  {saving ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />} Salvar
                </button>
                <button
                  onClick={() => {
                    setFresh(true);
                    inputRef.current?.focus();
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-[14px] font-bold text-zinc-800 active:scale-95"
                >
                  <Plus size={17} /> Nova arte
                </button>
              </div>
              <p className="mt-2 line-clamp-2 text-center text-[12px] text-zinc-500">“{active.prompt}”</p>
            </div>
          ) : (
            <div className="w-full pt-6 text-center">
              <span className="bg-brand mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg shadow-pink-500/30">
                <Wand2 size={26} />
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight">O que vamos criar hoje?</h1>
              <p className="mx-auto mt-1 max-w-sm text-[14px] text-zinc-500">Descreva a arte, anexe fotos do produto se quiser, e a IA cria o story ou post completo. Depois é só pedir ajustes.</p>
              <div className="mt-5 space-y-2 text-left">
                {(EXAMPLES[store.id] ?? EXAMPLES.celulares).map((ex) => (
                  <button
                    key={ex}
                    onClick={() => {
                      setPrompt(ex);
                      inputRef.current?.focus();
                    }}
                    className="w-full rounded-2xl border border-zinc-200 bg-white p-3 text-[13.5px] text-zinc-700 transition hover:border-pink-300 active:scale-[0.99]"
                  >
                    <Sparkles size={14} className="mr-1.5 inline text-pink-500" />
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <div className="w-full max-w-md rounded-2xl bg-red-50 p-3 text-center text-[13px] text-red-700">{error}</div>}

          {/* histórico */}
          {versions.length > 0 && !busy && (
            <div className="w-full">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-wider text-zinc-400">Suas artes</span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {versions.map((v) => (
                  <HistoryThumb
                    key={v.id}
                    v={v}
                    active={v.id === activeId}
                    photos={photos}
                    logo={useLogo ? logo : null}
                    onPick={() => {
                      setActiveId(v.id);
                      setFresh(false);
                    }}
                    onRemove={() => removeVersion(v.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* composer */}
      <footer className="shrink-0 border-t border-zinc-200 bg-white px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5">
        <div className="mx-auto max-w-2xl">
          <div className="no-scrollbar mb-2 flex items-center gap-2 overflow-x-auto">
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
            {photos.map((p, i) => (
              <div key={i} className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                <button onClick={() => removePhoto(i)} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white" aria-label={`Remover foto ${i + 1}`}>
                  <X size={11} />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button
                onClick={() => fileRef.current?.click()}
                className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-zinc-300 px-3 text-[12px] font-bold text-zinc-600"
              >
                <ImagePlus size={16} /> {photos.length ? "Foto" : "Fotos do produto"}
              </button>
            )}
            {logo && (
              <button
                onClick={() => setUseLogo((v) => !v)}
                className={clsx("h-9 shrink-0 rounded-full border px-3 text-[12px] font-bold", useLogo ? "border-transparent bg-zinc-900 text-white" : "border-zinc-200 text-zinc-600")}
              >
                {useLogo ? "✓ Minha logo" : "Minha logo"}
              </button>
            )}
            {!editing && (
              <div className="ml-auto flex shrink-0 rounded-xl bg-zinc-100 p-1">
                {(Object.keys(ART_SIZES) as ArtFormat[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={clsx("h-7 rounded-lg px-2.5 text-[12px] font-bold", format === f ? "bg-white shadow-sm" : "text-zinc-500")}
                  >
                    {f === "story" ? "Story" : f === "post" ? "Post" : "1:1"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!editing && !busy && (
            <div className="no-scrollbar -mx-3 mb-2 flex gap-1.5 overflow-x-auto px-3">
              {quick.map((q) => (
                <button
                  key={q.label}
                  onClick={() => generate(q.prompt)}
                  className="h-8 shrink-0 rounded-full border border-zinc-200 bg-white px-3 text-[12.5px] font-bold text-zinc-700 transition hover:border-pink-300 active:scale-95"
                >
                  {q.label}
                </button>
              ))}
            </div>
          )}

          {editing && (
            <div className="mb-1.5 flex items-center gap-2 text-[12px] text-zinc-500">
              <RotateCcw size={13} /> Ajustando a arte selecionada
              <button className="font-bold text-pink-600" onClick={() => setFresh(true)}>
                criar nova
              </button>
            </div>
          )}

          <div className="flex items-end gap-2 rounded-[22px] border border-zinc-200 bg-zinc-50 p-1.5 focus-within:border-pink-300 focus-within:ring-4 focus-within:ring-pink-100">
            <textarea
              ref={inputRef}
              rows={1}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(140, e.target.scrollHeight)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  generate();
                }
              }}
              placeholder={editing ? "Peça um ajuste: “fundo vermelho”" : "Ex.: arte de Natal para post da loja"}
              className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] outline-none placeholder:text-zinc-400"
              disabled={!!busy}
            />
            <button
              onClick={() => generate()}
              disabled={!prompt.trim() || !!busy}
              className="bg-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-md disabled:opacity-40"
              aria-label="Gerar arte"
            >
              {busy ? <Loader2 size={18} className="animate-spin" /> : <ArrowUp size={19} />}
            </button>
          </div>
          {remaining !== null && <p className="mt-1 text-center text-[11px] text-zinc-400">{remaining} artes restantes hoje</p>}
        </div>
      </footer>
    </div>
  );
}

function HistoryThumb({
  v,
  active,
  photos,
  logo,
  onPick,
  onRemove,
}: {
  v: Version;
  active: boolean;
  photos: string[];
  logo: string | null;
  onPick: () => void;
  onRemove: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let u: string | null = null;
    let alive = true;
    finalizeSvg(v.svg, photos, logo).then((svg) => {
      if (!alive) return;
      u = svgToBlobUrl(svg);
      setUrl(u);
    });
    return () => {
      alive = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [v.svg, photos, logo]);
  const { w, h } = ART_SIZES[v.format];
  return (
    <div className="group relative w-20 shrink-0">
      <button
        onClick={onPick}
        className={clsx("block w-full overflow-hidden rounded-xl border bg-zinc-100", active ? "ring-brand border-transparent" : "border-zinc-200")}
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url && <img src={url} alt={v.prompt} className="h-full w-full object-cover" />}
      </button>
      <button onClick={onRemove} className="absolute right-1 top-1 hidden rounded-md bg-white/90 p-0.5 text-red-500 shadow group-hover:block" aria-label="Apagar arte">
        <Trash2 size={12} />
      </button>
    </div>
  );
}
