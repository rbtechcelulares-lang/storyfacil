"use client";

import { Check, Copy, Loader2, RefreshCw, Wand2 } from "lucide-react";
import { useState } from "react";
import { TONES, type CaptionRequest, type CaptionResult, type CaptionTone } from "@/lib/caption";
import { displayEl } from "@/lib/vars";
import { useSettings } from "@/store/settings";
import { Button, Chip, Section, TextArea } from "@/components/ui";
import { renderDesign } from "../exporter";
import { useDesignContext, useStageProps } from "../useDesign";

export function CaptionPanel() {
  const { design, store, product, vars, skin, settings } = useDesignContext();
  const stageProps = useStageProps();
  const setSettings = useSettings((s) => s.set);
  const tone = (settings.captionTone as CaptionTone) || "vendedor";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CaptionResult | null>(null);
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const productInfo: Record<string, string> = {};
      for (const f of store.fields) if (product[f.key]) productInfo[f.label] = product[f.key];
      if (vars.preco) productInfo["Preço"] = vars.preco;
      if (vars.precoAntigo) productInfo["Preço antigo"] = vars.precoAntigo;
      if (vars.parcelamento) productInfo["Parcelamento"] = vars.parcelamento.replace(/^ou /, "");
      if (vars.desconto) productInfo["Desconto"] = vars.desconto;

      const texts = design.elements
        .map((e) => displayEl(e, vars, skin))
        .flatMap((e) => {
          if (e.kind === "price") return [e.label, e.oldPrice, e.price, e.installments];
          if ("text" in e) return [e.text];
          return [];
        })
        .filter((t): t is string => !!t && t.trim().length > 1);

      let image: string | undefined;
      try {
        image = await renderDesign(stageProps, { format: design.format, width: 512, mime: "image/jpeg", quality: 0.7 });
      } catch {}

      const body: CaptionRequest = {
        storeType: store.id,
        storeContext: store.aiContext,
        storeName: settings.storeName || undefined,
        instagram: settings.instagram ? `@${settings.instagram.replace(/^@/, "")}` : undefined,
        whatsapp: settings.whatsapp || undefined,
        city: settings.city || undefined,
        product: productInfo,
        texts: Array.from(new Set(texts)),
        season: skin.id !== "padrao" ? skin.name : undefined,
        tone,
        hashtagsBase: store.hashtags,
        image,
      };
      const res = await fetch("/api/caption", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível gerar agora");
      setResult(data);
      setCaption(data.caption);
      setTags(data.hashtags.join(" "));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-br from-orange-50 via-pink-50 to-violet-50 p-4">
        <div className="flex items-center gap-2 text-[15px] font-extrabold text-zinc-900">
          <Wand2 size={18} className="text-pink-600" /> Legenda com IA para o post
        </div>
        <p className="mt-1 text-[13px] text-zinc-600">
          A IA lê os dados do produto e os textos da arte e escreve a legenda com hashtags. Gratuita e ilimitada.
        </p>
      </div>

      <Section title="Tom da legenda">
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Chip key={t.value} active={tone === t.value} onClick={() => setSettings({ captionTone: t.value })} title={t.hint}>
              {t.label}
            </Chip>
          ))}
        </div>
      </Section>

      <Button className="w-full" size="lg" onClick={generate} disabled={loading}>
        {loading ? <Loader2 size={18} className="animate-spin" /> : result ? <RefreshCw size={18} /> : <Wand2 size={18} />}
        {loading ? "Escrevendo sua legenda..." : result ? "Gerar outra versão" : "Gerar legenda + hashtags"}
      </Button>
      {error && <p className="rounded-xl bg-red-50 p-3 text-[13px] text-red-600">{error}</p>}

      {result && (
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-zinc-700">Legenda</span>
              <Button size="sm" variant="soft" onClick={() => copy("caption", caption)}>
                {copied === "caption" ? <Check size={14} /> : <Copy size={14} />} Copiar
              </Button>
            </div>
            <TextArea rows={9} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-zinc-700">Hashtags</span>
              <Button size="sm" variant="soft" onClick={() => copy("tags", tags)}>
                {copied === "tags" ? <Check size={14} /> : <Copy size={14} />} Copiar
              </Button>
            </div>
            <TextArea rows={3} value={tags} onChange={(e) => setTags(e.target.value)} className="text-[13px] text-blue-700" />
          </div>
          <Button className="w-full" variant="dark" onClick={() => copy("all", `${caption}\n.\n.\n.\n${tags}`)}>
            {copied === "all" ? <Check size={16} /> : <Copy size={16} />} Copiar legenda + hashtags
          </Button>
          <p className="text-center text-[11px] text-zinc-400">gerado por {result.provider}</p>
        </div>
      )}
    </div>
  );
}
