"use client";

import { ArrowDownToLine, ArrowUpToLine, Check, ChevronDown, ChevronUp, Copy, Link2, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { FONTS, type FontId } from "@/lib/fonts";
import { KIND_LABEL } from "@/lib/elements";
import type { BadgeShape, CtaIcon, El, FontRef, HeadlineStyle, PriceStyle, Theme } from "@/lib/types";
import { displayEl } from "@/lib/vars";
import { useEditor } from "@/store/editor";
import { Button, Chip, IconButton, Input, Label, Slider, TextArea, Toggle } from "@/components/ui";
import { useDesignContext } from "../useDesign";
import { ColorPicker } from "./ColorPicker";

const FONT_OPTIONS: { value: FontRef; label: string }[] = [
  { value: "display", label: "Da data" },
  ...(Object.keys(FONTS) as FontId[]).map((k) => ({ value: k as FontRef, label: FONTS[k].label.split(" (")[0] })),
];

function FontPicker({ value, onChange }: { value: FontRef; onChange: (f: FontRef) => void }) {
  return (
    <div>
      <Label>Fonte</Label>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FONT_OPTIONS.map((f) => (
          <Chip
            key={f.value}
            active={value === f.value}
            onClick={() => onChange(f.value)}
            style={{ fontFamily: f.value === "display" ? undefined : `"${FONTS[f.value as FontId].family}"` }}
          >
            {f.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Options<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <Chip key={v} active={value === v} onClick={() => onChange(v)}>
            {l}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function ThemePicker({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  return (
    <Options<Theme>
      label="Visual"
      value={value}
      onChange={onChange}
      options={[
        ["light", "Claro"],
        ["dark", "Escuro"],
        ["glass", "Vidro"],
      ]}
    />
  );
}

export function Inspector() {
  const { design, palette, vars, skin } = useDesignContext();
  const selectedId = useEditor((s) => s.selectedId);
  const editTick = useEditor((s) => s.editTick);
  const { updateEl, removeEl, duplicateEl, moveLayer, select } = useEditor.getState();
  const textRef = useRef<HTMLTextAreaElement>(null);

  const raw = design.elements.find((e) => e.id === selectedId);

  useEffect(() => {
    if (editTick && textRef.current) {
      textRef.current.focus();
      textRef.current.select();
    }
  }, [editTick]);

  if (!raw) return null;
  const el = displayEl(raw, vars, skin);
  const up = (patch: Partial<El>) => updateEl(raw.id, patch);
  const bound = (field: string) => !!raw.bind?.[field];
  const linkedHint = (field: string) =>
    bound(field) ? (
      <span className="inline-flex items-center gap-1 text-emerald-600">
        <Link2 size={12} /> do produto
      </span>
    ) : undefined;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[15px] font-bold text-zinc-900">Editar {KIND_LABEL[raw.kind].toLowerCase()}</div>
        <div className="flex items-center">
          <IconButton label="Duplicar" onClick={() => duplicateEl(raw.id)}>
            <Copy size={18} />
          </IconButton>
          <IconButton label="Trazer para frente" onClick={() => moveLayer(raw.id, "up")}>
            <ChevronUp size={20} />
          </IconButton>
          <IconButton label="Enviar para trás" onClick={() => moveLayer(raw.id, "down")}>
            <ChevronDown size={20} />
          </IconButton>
          <IconButton label="Excluir" className="text-red-500 hover:bg-red-50" onClick={() => removeEl(raw.id)}>
            <Trash2 size={18} />
          </IconButton>
          <Button size="sm" variant="dark" className="ml-1" onClick={() => select(null)}>
            <Check size={16} /> OK
          </Button>
        </div>
      </div>

      {el.kind === "headline" && (
        <>
          <div>
            <Label hint={linkedHint("text")}>Texto</Label>
            <TextArea ref={textRef} rows={2} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <Options<HeadlineStyle>
            label="Estilo"
            value={el.style}
            onChange={(style) => up({ style })}
            options={[
              ["plain", "Simples"],
              ["gradient", "Degradê"],
              ["glass", "Vidro"],
              ["neon", "Neon"],
              ["box", "Caixa"],
              ["highlight", "Marca-texto"],
              ["outline", "Contorno"],
              ["shadow", "Sombra"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          <div className="grid grid-cols-2 gap-3">
            <Toggle checked={!!el.uppercase} onChange={(uppercase) => up({ uppercase })} label="MAIÚSCULAS" />
            <Options<"left" | "center" | "right">
              label="Alinhar"
              value={el.align}
              onChange={(align) => up({ align })}
              options={[
                ["left", "Esq."],
                ["center", "Centro"],
                ["right", "Dir."],
              ]}
            />
          </div>
          <ColorPicker label="Cor do texto" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
          {(el.style === "box" || el.style === "highlight") && (
            <ColorPicker label="Cor do fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} />
          )}
          <Slider label="Espaço entre letras" value={el.letterSpacing ?? 0} min={0} max={20} step={1} onChange={(letterSpacing) => up({ letterSpacing })} format={(v) => `${v}`} />
        </>
      )}

      {el.kind === "price" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label hint={linkedHint("price")}>Preço</Label>
              <Input ref={textRef as never} value={el.price} onChange={(e) => up({ price: e.target.value })} placeholder="R$ 999" />
            </div>
            <div>
              <Label hint={linkedHint("oldPrice")}>Preço antigo</Label>
              <Input value={el.oldPrice} onChange={(e) => up({ oldPrice: e.target.value })} placeholder="DE R$ 1.299" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label hint={linkedHint("label")}>Chamada</Label>
              <Input value={el.label} onChange={(e) => up({ label: e.target.value })} placeholder="POR APENAS" />
            </div>
            <div>
              <Label hint={linkedHint("installments")}>Parcelas</Label>
              <Input value={el.installments} onChange={(e) => up({ installments: e.target.value })} placeholder="ou 12x de R$ 99" />
            </div>
          </div>
          {!bound("price") && (
            <Button
              size="sm"
              variant="soft"
              onClick={() =>
                updateEl(raw.id, { bind: { ...(raw.bind ?? {}), price: "{preco}", oldPrice: "{de}", installments: "{parcelamento}" } } as Partial<El>)
              }
            >
              <Link2 size={14} /> Puxar valores do produto
            </Button>
          )}
          <Options<PriceStyle>
            label="Estilo"
            value={el.style}
            onChange={(style) => up({ style })}
            options={[
              ["glass", "Vidro"],
              ["card", "Card"],
              ["gradient", "Degradê"],
              ["pill", "Pílula"],
              ["stack", "Bloco"],
              ["tag", "Etiqueta"],
              ["circle", "Círculo"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          {!["glass", "card", "gradient"].includes(el.style) && (
            <>
              <ColorPicker label="Fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} allowNone={el.style === "stack"} />
              <ColorPicker label="Cor do preço" value={el.accent} palette={palette} onChange={(accent) => up({ accent })} allowAuto />
              <ColorPicker label="Cor dos textos" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
            </>
          )}
        </>
      )}

      {el.kind === "badge" && (
        <>
          <div>
            <Label hint={linkedHint("text")}>Texto do selo</Label>
            <TextArea ref={textRef} rows={2} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <Options<BadgeShape>
            label="Formato"
            value={el.shape}
            onChange={(shape) => up({ shape })}
            options={[
              ["sticker", "Adesivo"],
              ["ring", "Anel"],
              ["pill", "Pílula"],
              ["burst", "Estourado"],
              ["seal", "Selo"],
              ["circle", "Círculo"],
              ["rounded", "Etiqueta"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          <ColorPicker label="Fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} />
          <ColorPicker label="Texto" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
        </>
      )}

      {el.kind === "ribbon" && (
        <>
          <div>
            <Label hint={linkedHint("text")}>Texto da faixa</Label>
            <Input ref={textRef as never} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <Options<"tape" | "band" | "gradient">
            label="Estilo"
            value={el.style}
            onChange={(style) => up({ style })}
            options={[
              ["gradient", "Fita degradê"],
              ["tape", "Fita repetida"],
              ["band", "Faixa"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          <ColorPicker label="Fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} />
          <ColorPicker label="Texto" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
        </>
      )}

      {el.kind === "cta" && (
        <>
          <div>
            <Label hint={linkedHint("text")}>Texto do botão</Label>
            <Input ref={textRef as never} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <Options<CtaIcon>
            label="Ícone"
            value={el.icon}
            onChange={(icon) => up({ icon })}
            options={[
              ["direct", "Direct"],
              ["whatsapp", "WhatsApp"],
              ["arrow", "Seta"],
              ["link", "Link"],
              ["cart", "Carrinho"],
              ["none", "Nenhum"],
            ]}
          />
          <Options<"pill" | "outline" | "glass" | "gradient" | "link">
            label="Estilo"
            value={el.style}
            onChange={(style) => up({ style })}
            options={[
              ["gradient", "Degradê"],
              ["link", "Link do Insta"],
              ["glass", "Vidro"],
              ["pill", "Cheio"],
              ["outline", "Contorno"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          {el.style === "pill" && <ColorPicker label="Fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} />}
          <ColorPicker label="Texto" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
        </>
      )}

      {el.kind === "list" && (
        <>
          <div>
            <Label hint={linkedHint("text") ?? "um item por linha"}>Itens</Label>
            <TextArea ref={textRef} rows={3} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <Options<"checks" | "chips" | "bullets" | "glass" | "table">
            label="Estilo"
            value={el.style}
            onChange={(style) => up({ style })}
            options={[
              ["glass", "Vidro"],
              ["chips", "Etiquetas"],
              ["checks", "Com check"],
              ["bullets", "Pontos"],
              ["table", "Tabela de preços"],
            ]}
          />
          {el.style === "table" && <p className="-mt-3 text-[12px] text-zinc-500">Uma linha por item, separando nome e valor com | (ex.: iPhone 13 | R$ 2.799)</p>}
          <Options<"left" | "center">
            label="Alinhar"
            value={el.align}
            onChange={(align) => up({ align })}
            options={[
              ["left", "Esquerda"],
              ["center", "Centro"],
            ]}
          />
          <FontPicker value={el.font} onChange={(font) => up({ font })} />
          <ColorPicker label="Fundo" value={el.bg} palette={palette} onChange={(bg) => up({ bg })} allowNone={el.style !== "chips"} />
          <ColorPicker label="Texto" value={el.color} palette={palette} onChange={(color) => up({ color })} allowAuto />
          {el.style !== "chips" && <ColorPicker label="Marcador" value={el.accent} palette={palette} onChange={(accent) => up({ accent })} />}
        </>
      )}

      {el.kind === "notify" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label hint={linkedHint("app")}>App / loja</Label>
              <Input value={el.app} onChange={(e) => up({ app: e.target.value })} />
            </div>
            <div>
              <Label>Horário</Label>
              <Input value={el.time} onChange={(e) => up({ time: e.target.value })} />
            </div>
          </div>
          <div>
            <Label hint={linkedHint("title")}>Título</Label>
            <Input ref={textRef as never} value={el.title} onChange={(e) => up({ title: e.target.value })} />
          </div>
          <div>
            <Label hint={linkedHint("text")}>Mensagem</Label>
            <TextArea rows={2} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <ThemePicker value={el.theme} onChange={(theme) => up({ theme })} />
        </>
      )}

      {el.kind === "chat" && (
        <>
          <div>
            <Label hint={linkedHint("ask")}>Pergunta do cliente</Label>
            <TextArea ref={textRef} rows={2} value={el.ask} onChange={(e) => up({ ask: e.target.value })} />
          </div>
          <div>
            <Label hint={linkedHint("reply")}>Resposta da loja</Label>
            <TextArea rows={2} value={el.reply} onChange={(e) => up({ reply: e.target.value })} />
          </div>
          <ColorPicker label="Cor da resposta" value={el.accent} palette={palette} onChange={(accent) => up({ accent })} />
        </>
      )}

      {el.kind === "stock" && (
        <>
          <div>
            <Label>Texto</Label>
            <Input ref={textRef as never} value={el.text} onChange={(e) => up({ text: e.target.value })} />
          </div>
          <div>
            <Label hint="{n} = porcentagem">Texto da direita</Label>
            <Input value={el.caption ?? "{n}% vendido"} onChange={(e) => up({ caption: e.target.value })} />
          </div>
          <Slider label="Porcentagem" value={el.percent} min={5} max={100} step={1} onChange={(percent) => up({ percent })} format={(v) => `${v}%`} />
          <ThemePicker value={el.theme} onChange={(theme) => up({ theme })} />
        </>
      )}

      {el.kind === "countdown" && (
        <>
          <div>
            <Label>Chamada</Label>
            <Input ref={textRef as never} value={el.label} onChange={(e) => up({ label: e.target.value })} />
          </div>
          <div>
            <Label hint="ex: 23:59:59 ou 02:10:30:00">Tempo</Label>
            <Input value={el.time} onChange={(e) => up({ time: e.target.value.replace(/[^\d:]/g, "") })} />
          </div>
          <ThemePicker value={el.theme} onChange={(theme) => up({ theme })} />
        </>
      )}

      {el.kind === "poll" && (
        <>
          <div>
            <Label hint={linkedHint("question")}>Pergunta</Label>
            <Input ref={textRef as never} value={el.question} onChange={(e) => up({ question: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Opção 1</Label>
              <Input value={el.a} onChange={(e) => up({ a: e.target.value })} />
            </div>
            <div>
              <Label>Opção 2</Label>
              <Input value={el.b} onChange={(e) => up({ b: e.target.value })} />
            </div>
          </div>
        </>
      )}

      {el.kind === "question" && (
        <>
          <div>
            <Label hint={linkedHint("title")}>Pergunta da caixinha</Label>
            <Input ref={textRef as never} value={el.title} onChange={(e) => up({ title: e.target.value })} />
          </div>
          <div>
            <Label>Texto do campo</Label>
            <Input value={el.placeholder} onChange={(e) => up({ placeholder: e.target.value })} />
          </div>
        </>
      )}

      {el.kind === "emoji" && (
        <div>
          <Label>Emoji</Label>
          <Input ref={textRef as never} value={el.char} onChange={(e) => up({ char: e.target.value })} className="text-2xl" />
        </div>
      )}

      {el.kind === "logo" && (
        <Toggle checked={!!el.plate} onChange={(plate) => up({ plate })} label="Fundo branco atrás da logo" />
      )}

      <div className="space-y-2 rounded-2xl bg-zinc-50 p-3">
        <Slider label="Tamanho" value={raw.scale} min={0.2} max={3} onChange={(scale) => updateEl(raw.id, { scale, moved: true }, false)} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Girar" value={raw.rotation} min={-180} max={180} step={1} onChange={(rotation) => updateEl(raw.id, { rotation, moved: true }, false)} format={(v) => `${Math.round(v)}°`} />
        <Slider label="Opacidade" value={raw.opacity ?? 1} min={0.1} max={1} onChange={(opacity) => updateEl(raw.id, { opacity }, false)} format={(v) => `${Math.round(v * 100)}%`} />
        <div className="flex gap-2 pt-1">
          <Button size="sm" variant="soft" onClick={() => moveLayer(raw.id, "top")}>
            <ArrowUpToLine size={14} /> Frente
          </Button>
          <Button size="sm" variant="soft" onClick={() => moveLayer(raw.id, "bottom")}>
            <ArrowDownToLine size={14} /> Trás
          </Button>
          <Button size="sm" variant="soft" onClick={() => updateEl(raw.id, { x: 0.5, moved: true })}>
            Centralizar
          </Button>
        </div>
      </div>
    </div>
  );
}
