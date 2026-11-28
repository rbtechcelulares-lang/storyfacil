"use client";

import clsx from "clsx";
import { isToken, type ColorRef, type Palette, type PaletteToken } from "@/lib/colors";

const TOKEN_LABEL: Record<PaletteToken, string> = {
  primary: "Principal",
  secondary: "Secundária",
  accent: "Destaque",
  dark: "Escuro",
  light: "Claro",
};

export function ColorPicker({
  label,
  value,
  palette,
  onChange,
  allowAuto,
  allowNone,
}: {
  label: string;
  value: ColorRef;
  palette: Palette;
  onChange: (c: ColorRef) => void;
  allowAuto?: boolean;
  allowNone?: boolean;
}) {
  const custom = !isToken(value) && value !== "auto" && value !== "none" ? value : null;
  return (
    <div>
      <div className="mb-1.5 text-[13px] font-semibold text-zinc-700">{label}</div>
      <div className="flex flex-wrap items-center gap-2">
        {allowAuto && (
          <button
            onClick={() => onChange("auto")}
            title="Automático (contraste)"
            className={clsx(
              "flex h-9 items-center rounded-full border px-2.5 text-[11px] font-bold text-zinc-600",
              value === "auto" ? "ring-brand border-transparent" : "border-zinc-200",
            )}
          >
            AUTO
          </button>
        )}
        {allowNone && (
          <button
            onClick={() => onChange("none")}
            title="Sem fundo"
            className={clsx(
              "relative h-9 w-9 overflow-hidden rounded-full border bg-white",
              value === "none" ? "ring-brand border-transparent" : "border-zinc-200",
            )}
          >
            <span className="absolute left-1/2 top-1/2 h-[2px] w-10 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-red-400" />
          </button>
        )}
        {(Object.keys(TOKEN_LABEL) as PaletteToken[]).map((t) => (
          <button
            key={t}
            onClick={() => onChange(t)}
            title={TOKEN_LABEL[t]}
            className={clsx("h-9 w-9 rounded-full border border-black/10", value === t && "ring-brand")}
            style={{ background: palette[t] }}
          />
        ))}
        <label
          title="Cor personalizada"
          className={clsx(
            "relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/10",
            custom && "ring-brand",
          )}
          style={{ background: custom ?? "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }}
        >
          <input
            type="color"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            value={custom ?? "#ff2d6f"}
            onChange={(e) => onChange(e.target.value.toUpperCase() as ColorRef)}
          />
        </label>
      </div>
    </div>
  );
}
