"use client";

import type { ReactNode } from "react";
import { Circle, Group, Image as KImage, Line, Path, Rect, Star, Text } from "react-konva";
import { contrast, hexToHsl, hslToHex, resolveColor, shade, solid, withAlpha, type Palette } from "@/lib/colors";
import { BODY_FONT, BODY_FONT_LIGHT, UI_FONT } from "@/lib/fonts";
import { autoBreak, measure } from "@/lib/measure";
import { parseMoney, splitPrice } from "@/lib/money";
import { CANVAS_ICONS, CHECK_PATH } from "@/lib/canvasIcons";
import type { Skin } from "@/lib/skins";
import { fontOf } from "@/lib/vars";
import type {
  BadgeEl,
  ChatEl,
  CountdownEl,
  CtaEl,
  El,
  EmojiEl,
  HeadlineEl,
  ImageEl,
  ListEl,
  LogoEl,
  NotifyEl,
  PollEl,
  PriceEl,
  QuestionEl,
  RibbonEl,
  StockEl,
  Theme,
} from "@/lib/types";

export type RenderCtx = {
  palette: Palette;
  skin: Skin;
  /** cor de fundo atrás dos elementos (para cores "auto") */
  base: string;
  canvasW: number;
  canvasH: number;
  logo: HTMLImageElement | null;
  images: Record<string, HTMLImageElement>;
  interactive: boolean;
};

export type Rendered = { w: number; h: number; node: ReactNode };

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/* ================================================================== helpers */

/** cor de destaque legível sobre `against` (senão cai para `fallback`) */
function legible(c: string, against: string, fallback: string, min = 2.2) {
  return contrast(c, against) >= min ? c : fallback;
}

/** Degradê moderno a partir da cor principal (variação de matiz, estilo stories). */
export function gradStops(p: Palette): [string, string, string] {
  let base = p.primary;
  const [, s0] = hexToHsl(base);
  if (s0 < 0.18) base = p.accent;
  const [h, s, l] = hexToHsl(base);
  const ss = Math.max(0.55, s);
  const ll = Math.min(0.62, Math.max(0.42, l));
  return [hslToHex(h - 28, ss, Math.min(0.66, ll + 0.06)), hslToHex(h, ss, ll), hslToHex(h + 34, ss, Math.max(0.36, ll - 0.06))];
}

function gradProps(w: number, h: number, stops: string[], dir: "x" | "diag" = "diag") {
  const colorStops = stops.flatMap((c, i) => [i / (stops.length - 1), c]);
  return {
    fillLinearGradientStartPoint: { x: 0, y: dir === "x" ? h / 2 : 0 },
    fillLinearGradientEndPoint: { x: w, y: dir === "x" ? h / 2 : h },
    fillLinearGradientColorStops: colorStops,
  };
}

const softShadow = { shadowColor: "#000", shadowOpacity: 0.22, shadowBlur: 34, shadowOffsetY: 12 };

function glass(theme: Theme) {
  if (theme === "light") return { fill: "rgba(255,255,255,0.94)", stroke: "rgba(255,255,255,1)", strokeWidth: 0, text: "#111114", muted: "#6B6B76", track: "#ECECF1" };
  if (theme === "dark") return { fill: "rgba(18,18,24,0.86)", stroke: "rgba(255,255,255,0.12)", strokeWidth: 2, text: "#FFFFFF", muted: "rgba(255,255,255,0.62)", track: "rgba(255,255,255,0.14)" };
  // vidro fosco escurecido: lê bem sobre fotos claras e escuras
  return { fill: "rgba(14,14,20,0.46)", stroke: "rgba(255,255,255,0.42)", strokeWidth: 2.5, text: "#FFFFFF", muted: "rgba(255,255,255,0.78)", track: "rgba(255,255,255,0.22)" };
}

/** desconto calculado a partir dos textos de preço */
function discountOf(oldText: string, priceText: string): string {
  const o = parseMoney(oldText);
  const n = parseMoney(priceText);
  if (!o || !n || o <= n) return "";
  return `-${Math.round((1 - n / o) * 100)}%`;
}

/* ================================================================== título */

function renderHeadline(el: HeadlineEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const text = (el.uppercase ? el.text.toUpperCase() : el.text) || " ";
  const ls = el.letterSpacing ?? 0;
  const lh = f.lineHeight;
  let size = el.size;
  const opts = () => ({ family: f.family, weight: f.weight, size, letterSpacing: ls, lineHeight: lh });
  let m = measure(text, opts());
  const boxed = el.style === "box" || el.style === "highlight" || el.style === "glass";
  const padFactor = el.style === "glass" ? 0.42 : boxed ? 0.32 : el.style === "outline" || el.style === "neon" ? 0.08 : 0;
  const maxW = (ctx.canvasW * 0.94) / el.scale - size * padFactor * 2;
  if (m.width > maxW) {
    size = (size * maxW) / m.width;
    m = measure(text, opts());
  }
  const px = size * padFactor;
  const py =
    el.style === "box" ? size * 0.18 : el.style === "glass" ? size * 0.22 : el.style === "highlight" ? size * 0.06 : el.style === "outline" || el.style === "neon" ? size * 0.08 : 0;
  const w = m.width + px * 2;
  const h = m.height + py * 2;
  const bg = resolveColor(el.bg, p) ?? p.primary;
  const against = el.style === "glass" ? "#333333" : boxed ? bg : ctx.base;
  const color = solid(el.color, p, against);

  const common = {
    x: px,
    y: py,
    width: m.width,
    text,
    fontFamily: f.family,
    fontStyle: f.weight,
    fontSize: size,
    lineHeight: lh,
    letterSpacing: ls,
    align: el.align,
    listening: false,
  } as const;

  let back: ReactNode = null;
  let front: ReactNode;

  if (el.style === "gradient") {
    const stops = gradStops(p);
    front = (
      <Text
        {...common}
        {...gradProps(m.width, m.height, stops, "x")}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: m.width, y: m.height }}
        shadowColor="#000"
        shadowOpacity={0.55}
        shadowBlur={size * 0.22}
        shadowOffsetY={size * 0.03}
      />
    );
  } else if (el.style === "neon") {
    const picked = solid(el.color === "auto" || el.color === "light" ? "primary" : el.color, p);
    const glow = hexToHsl(picked)[1] < 0.25 || hexToHsl(picked)[2] < 0.2 ? gradStops(p)[1] : picked;
    front = (
      <>
        <Text {...common} fill={glow} stroke={glow} strokeWidth={size * 0.05} shadowColor={glow} shadowBlur={size * 0.5} shadowOpacity={1} />
        <Text {...common} fill="#FFFFFF" shadowColor={glow} shadowBlur={size * 0.18} shadowOpacity={1} />
      </>
    );
  } else if (el.style === "outline") {
    front = <Text {...common} fillEnabled={false} stroke={color} strokeWidth={Math.max(2, size * 0.028)} />;
  } else {
    const shadowy = el.style === "shadow" || el.style === "plain";
    front = (
      <Text
        {...common}
        fill={el.style === "glass" ? "#FFFFFF" : color}
        shadowColor={shadowy ? "#000" : undefined}
        shadowOpacity={el.style === "shadow" ? 0.55 : el.style === "plain" ? 0.25 : 0}
        shadowBlur={el.style === "shadow" ? size * 0.25 : size * 0.12}
        shadowOffsetY={el.style === "shadow" ? size * 0.05 : size * 0.02}
      />
    );
  }

  if (el.style === "box") {
    back = <Rect width={w} height={h} fill={bg} cornerRadius={Math.min(h / 2, size * 0.3)} listening={false} {...softShadow} />;
  } else if (el.style === "glass") {
    const g = glass("glass");
    back = <Rect width={w} height={h} fill={g.fill} stroke={g.stroke} strokeWidth={g.strokeWidth} cornerRadius={Math.min(h / 2, size * 0.5)} listening={false} {...softShadow} />;
  } else if (el.style === "highlight") {
    const lineH = size * lh;
    back = (
      <>
        {m.lines.map((l, i) => {
          const lw = l.width + px * 2;
          const x = el.align === "left" ? 0 : el.align === "right" ? w - lw : (w - lw) / 2;
          return <Rect key={i} x={x} y={py + i * lineH - size * 0.02} width={lw} height={lineH + size * 0.04} fill={bg} cornerRadius={size * 0.16} listening={false} />;
        })}
      </>
    );
  }
  return {
    w,
    h,
    node: (
      <>
        {back}
        {front}
      </>
    ),
  };
}

/* ================================================================== preço */

type Line_ = { w: number; h: number; draw: (x: number, y: number) => ReactNode };

function priceRow(price: string, family: string, weight: string, S: number, fill: string | string[]): Line_ {
  const parts = splitPrice(price);
  const paint = (w: number, h: number) =>
    Array.isArray(fill) ? { ...gradProps(w, h, fill, "x"), fillLinearGradientStartPoint: { x: 0, y: 0 }, fillLinearGradientEndPoint: { x: w, y: h } } : { fill };
  if (!parts) {
    const m = measure(price, { family, weight, size: S * 0.6, lineHeight: 1 });
    return {
      w: m.width,
      h: m.height,
      draw: (x, y) => <Text x={x} y={y} text={price} fontFamily={family} fontStyle={weight} fontSize={S * 0.6} lineHeight={1} {...paint(m.width, m.height)} listening={false} />,
    };
  }
  const small = S * 0.4;
  const mp = measure(parts.prefix, { family, weight, size: small, lineHeight: 1 });
  const mi = measure(parts.int, { family, weight, size: S, lineHeight: 1, letterSpacing: -S * 0.02 });
  const mc = parts.cents ? measure(parts.cents, { family, weight, size: small, lineHeight: 1 }) : { width: 0, height: 0 };
  const gap = S * 0.06;
  const w = mp.width + gap + mi.width + (parts.cents ? gap * 0.4 + mc.width : 0);
  const h = mi.height;
  const topOff = S * 0.12;
  return {
    w,
    h,
    draw: (x, y) => (
      <>
        <Text x={x} y={y + topOff} text={parts.prefix} fontFamily={family} fontStyle={weight} fontSize={small} lineHeight={1} {...paint(mp.width, small)} listening={false} />
        <Text
          x={x + mp.width + gap}
          y={y}
          text={parts.int}
          fontFamily={family}
          fontStyle={weight}
          fontSize={S}
          letterSpacing={-S * 0.02}
          lineHeight={1}
          {...paint(mi.width, mi.height)}
          listening={false}
        />
        {parts.cents && (
          <Text x={x + mp.width + gap + mi.width + gap * 0.4} y={y + topOff} text={parts.cents} fontFamily={family} fontStyle={weight} fontSize={small} lineHeight={1} {...paint(mc.width, small)} listening={false} />
        )}
      </>
    ),
  };
}

function smallLine(text: string, size: number, color: string, opts: { strike?: boolean; ls?: number; light?: boolean; weight?: string } = {}): Line_ {
  const fnt = opts.light ? BODY_FONT_LIGHT : BODY_FONT;
  const weight = opts.weight ?? fnt.weight;
  const m = measure(text, { family: fnt.family, weight, size, letterSpacing: opts.ls ?? 0, lineHeight: 1.15 });
  return {
    w: m.width,
    h: m.height,
    draw: (x, y) => (
      <Text
        x={x}
        y={y}
        width={m.width}
        align="center"
        text={text}
        fontFamily={fnt.family}
        fontStyle={weight}
        fontSize={size}
        letterSpacing={opts.ls ?? 0}
        lineHeight={1.15}
        fill={color}
        textDecoration={opts.strike ? "line-through" : ""}
        listening={false}
      />
    ),
  };
}

function stackRows(rows: Line_[], gap: number, offX: number, offY: number, innerW: number) {
  let y = offY;
  return rows.map((r, i) => {
    const node = <Group key={i}>{r.draw(offX + (innerW - r.w) / 2, y)}</Group>;
    y += r.h + gap;
    return node;
  });
}

function discountPill(text: string, x: number, y: number, p: Palette, rotation = 8): ReactNode {
  if (!text) return null;
  const m = measure(text, { family: "Inter", weight: "800", size: 34, lineHeight: 1 });
  const w = m.width + 34;
  const h = m.height + 20;
  const stops = gradStops(p);
  return (
    <Group x={x} y={y} rotation={rotation} offsetX={w / 2} offsetY={h / 2} listening={false}>
      <Rect width={w} height={h} cornerRadius={h / 2} {...gradProps(w, h, stops, "x")} shadowColor={stops[1]} shadowOpacity={0.45} shadowBlur={18} shadowOffsetY={6} />
      <Text x={17} y={10} text={text} fontFamily="Inter" fontStyle="800" fontSize={34} lineHeight={1} fill="#FFFFFF" />
    </Group>
  );
}

function renderPrice(el: PriceEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const hasAny = el.price || el.label || el.oldPrice || el.installments;
  if (!hasAny) {
    if (!ctx.interactive) return { w: 1, h: 1, node: null };
    return placeholder("PREÇO", 360, 160, p);
  }
  if (el.style === "pill") return pricePill(el, ctx, f.family, f.weight);
  if (el.style === "circle") return priceCircle(el, ctx, f.family, f.weight);
  if (el.style === "glass" || el.style === "card" || el.style === "gradient") return priceModern(el, ctx, f.family, f.weight);

  const bg = resolveColor(el.bg, p);
  const against = bg ?? ctx.base;
  const fg = solid(el.color, p, against);
  const accent = el.accent === "auto" ? fg : legible(solid(el.accent, p, against), against, fg);
  const S = el.style === "tag" ? 120 : 150;
  const rows: Line_[] = [];
  if (el.label) rows.push(smallLine(el.label.toUpperCase(), 32, fg, { ls: 4 }));
  if (el.oldPrice) rows.push(smallLine(el.oldPrice, 36, withAlpha(fg, 0.75), { strike: true, light: true }));
  if (el.price) rows.push(priceRow(el.price, f.family, f.weight, S, accent));
  if (el.installments) rows.push(smallLine(el.installments, 32, fg, { light: true }));

  const gap = 10;
  const innerW = Math.max(...rows.map((r) => r.w));
  const innerH = rows.reduce((a, r) => a + r.h, 0) + gap * (rows.length - 1);
  const isTag = el.style === "tag";
  const notch = isTag ? 70 : 0;
  const padX = bg ? 48 : 0;
  const padY = bg ? 30 : 0;
  const w = innerW + padX * 2 + notch;
  const h = innerH + padY * 2;
  const content = stackRows(rows, gap, notch + padX, padY, innerW);

  let back: ReactNode = null;
  if (bg && isTag) {
    back = (
      <>
        <Line points={[notch, 0, w, 0, w, h, notch, h, 0, h / 2]} closed fill={bg} lineJoin="round" listening={false} {...softShadow} />
        <Circle x={notch * 0.62} y={h / 2} radius={11} fill={shade(bg, -0.3)} listening={false} />
      </>
    );
  } else if (bg) {
    back = <Rect width={w} height={h} fill={bg} cornerRadius={40} listening={false} {...softShadow} />;
  }
  return {
    w,
    h,
    node: (
      <>
        {back}
        {content}
      </>
    ),
  };
}

/** Estilos modernos: vidro fosco, card branco estilo sticker do Instagram, degradê. */
function priceModern(el: PriceEl, ctx: RenderCtx, family: string, weight: string): Rendered {
  const p = ctx.palette;
  const stops = gradStops(p);
  const style = el.style;
  const theme: Theme = style === "card" ? "light" : "glass";
  const g = glass(theme);
  const muted = style === "gradient" ? "rgba(255,255,255,0.82)" : g.muted;
  const priceFill: string | string[] = style === "card" ? stops : "#FFFFFF";

  const rows: Line_[] = [];
  if (el.label) rows.push(smallLine(el.label.toUpperCase(), 28, muted, { ls: 5, weight: "700" }));
  if (el.oldPrice) rows.push(smallLine(el.oldPrice, 34, muted, { strike: true, light: true }));
  if (el.price) rows.push(priceRow(el.price, family, weight, 140, priceFill));

  // parcelas em "chip"
  let chip: { w: number; h: number; line: Line_ } | null = null;
  if (el.installments) {
    const line = smallLine(el.installments, 30, style === "card" ? "#FFFFFF" : style === "gradient" ? stops[1] : "#111114", { weight: "700" });
    chip = { w: line.w + 44, h: line.h + 22, line };
  }
  const gap = 8;
  const innerW = Math.max(...rows.map((r) => r.w), chip?.w ?? 0);
  const rowsH = rows.reduce((a, r) => a + r.h, 0) + gap * Math.max(0, rows.length - 1);
  const padX = 56;
  const padY = 40;
  const chipGap = chip ? 20 : 0;
  const w = innerW + padX * 2;
  const h = rowsH + chipGap + (chip?.h ?? 0) + padY * 2;
  const r = 48;
  const disc = discountOf(el.oldPrice, el.price);

  let back: ReactNode;
  if (style === "gradient") back = <Rect width={w} height={h} cornerRadius={r} {...gradProps(w, h, stops)} shadowColor={stops[1]} shadowOpacity={0.4} shadowBlur={40} shadowOffsetY={14} listening={false} />;
  else back = <Rect width={w} height={h} cornerRadius={r} fill={g.fill} stroke={g.stroke} strokeWidth={g.strokeWidth} listening={false} {...softShadow} />;

  const chipY = padY + rowsH + chipGap;
  return {
    w,
    h,
    node: (
      <>
        {back}
        {stackRows(rows, gap, padX, padY, innerW)}
        {chip && (
          <>
            <Rect
              x={(w - chip.w) / 2}
              y={chipY}
              width={chip.w}
              height={chip.h}
              cornerRadius={chip.h / 2}
              {...(style === "card" ? gradProps(chip.w, chip.h, stops, "x") : { fill: style === "gradient" ? "#FFFFFF" : "rgba(255,255,255,0.92)" })}
              listening={false}
            />
            {chip.line.draw((w - chip.line.w) / 2, chipY + 11)}
          </>
        )}
        {disc && discountPill(disc, w - 30, 18, p)}
      </>
    ),
  };
}

function pricePill(el: PriceEl, ctx: RenderCtx, family: string, weight: string): Rendered {
  const p = ctx.palette;
  const bg = resolveColor(el.bg, p) ?? p.light;
  const fg = solid(el.color, p, bg);
  const accent = el.accent === "auto" ? fg : legible(solid(el.accent, p, bg), bg, fg);
  const S = 112;
  const main = el.price ? priceRow(el.price, family, weight, S, accent) : null;
  const topText = [el.label, el.oldPrice].filter(Boolean).join(" ").toUpperCase();
  const top = topText ? smallLine(topText, 30, "#FFFFFF", { strike: !!el.oldPrice && !el.label, light: true }) : null;
  const bottom = el.installments ? smallLine(el.installments, 30, "#FFFFFF", { light: true }) : null;
  const padX = 56;
  const padY = 22;
  const pillW = (main?.w ?? 200) + padX * 2;
  const pillH = (main?.h ?? 80) + padY * 2;
  const chipPadX = 26;
  const chipPadY = 10;
  const topW = top ? top.w + chipPadX * 2 : 0;
  const topH = top ? top.h + chipPadY * 2 : 0;
  const botW = bottom ? bottom.w + chipPadX * 2 : 0;
  const botH = bottom ? bottom.h + chipPadY * 2 : 0;
  const w = Math.max(pillW, topW, botW);
  const overlap = 14;
  const pillY = top ? topH - overlap : 0;
  const h = pillY + pillH + (bottom ? botH - overlap : 0);
  const chipBg = withAlpha("#0B0B10", 0.86);
  return {
    w,
    h,
    node: (
      <>
        <Rect x={(w - pillW) / 2} y={pillY} width={pillW} height={pillH} fill={bg} cornerRadius={pillH / 2} listening={false} {...softShadow} />
        {main?.draw((w - main.w) / 2, pillY + padY)}
        {top && (
          <>
            <Rect x={(w - topW) / 2} y={0} width={topW} height={topH} fill={chipBg} cornerRadius={topH / 2} listening={false} />
            {top.draw((w - top.w) / 2, chipPadY)}
          </>
        )}
        {bottom && (
          <>
            <Rect x={(w - botW) / 2} y={pillY + pillH - overlap} width={botW} height={botH} fill={chipBg} cornerRadius={botH / 2} listening={false} />
            {bottom.draw((w - bottom.w) / 2, pillY + pillH - overlap + chipPadY)}
          </>
        )}
      </>
    ),
  };
}

function priceCircle(el: PriceEl, ctx: RenderCtx, family: string, weight: string): Rendered {
  const p = ctx.palette;
  const bg = solid(el.bg === "none" ? "accent" : el.bg, p);
  const textC = solid(el.color, p, bg);
  const acc = el.accent === "auto" ? textC : legible(solid(el.accent, p, bg), bg, textC);
  const rows: Line_[] = [];
  if (el.label) rows.push(smallLine(el.label.toUpperCase(), 28, textC, { ls: 3 }));
  if (el.oldPrice) rows.push(smallLine(el.oldPrice, 30, withAlpha(textC, 0.8), { strike: true, light: true }));
  if (el.price) rows.push(priceRow(el.price, family, weight, 104, acc));
  if (el.installments) rows.push(smallLine(autoBreak(el.installments.replace(/^ou /, ""), 14), 26, textC, { light: true }));
  const gap = 6;
  const innerW = Math.max(...rows.map((r) => r.w));
  const innerH = rows.reduce((a, r) => a + r.h, 0) + gap * (rows.length - 1);
  const R = Math.sqrt((innerW / 2) ** 2 + (innerH / 2) ** 2) * 0.93 + 26;
  const d = R * 2;
  return {
    w: d,
    h: d,
    node: (
      <>
        <Circle x={R} y={R} radius={R} fill={bg} listening={false} {...softShadow} />
        <Circle x={R} y={R} radius={R - 14} stroke={withAlpha(textC, 0.35)} strokeWidth={2.5} listening={false} />
        {stackRows(rows, gap, (d - innerW) / 2, (d - innerH) / 2, innerW)}
      </>
    ),
  };
}

/* ================================================================== selo */

function renderBadge(el: BadgeEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const stops = gradStops(p);
  const bg = solid(el.bg === "none" ? "accent" : el.bg, p);
  const fg = solid(el.color, p, bg);

  if (el.shape === "pill") {
    // pílula com "ponto vivo" — visual de app
    const text = (el.text || " ").replace(/\n/g, " ").toUpperCase();
    const size = 40;
    const m = measure(text, { family: "Inter", weight: "800", size, lineHeight: 1, letterSpacing: 1.5 });
    const dot = 14;
    const padX = 34;
    const h = m.height + 40;
    const w = padX * 2 + dot * 2 + 18 + m.width;
    const pillBg = el.bg === "none" ? "rgba(255,255,255,0.95)" : bg;
    const txt = el.bg === "none" ? "#111114" : fg;
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} cornerRadius={h / 2} fill={pillBg} listening={false} {...softShadow} />
          <Circle x={padX + dot} y={h / 2} radius={dot + 7} fill={withAlpha(stops[1], 0.25)} listening={false} />
          <Circle x={padX + dot} y={h / 2} radius={dot} {...gradProps(dot * 2, dot * 2, stops)} fillLinearGradientStartPoint={{ x: -dot, y: -dot }} fillLinearGradientEndPoint={{ x: dot, y: dot }} listening={false} />
          <Text x={padX + dot * 2 + 18} y={(h - m.height) / 2 + 1} text={text} fontFamily="Inter" fontStyle="800" fontSize={size} letterSpacing={1.5} lineHeight={1} fill={txt} listening={false} />
        </>
      ),
    };
  }

  const text = autoBreak((el.text || " ").toUpperCase(), 10);
  const size = 62;
  const m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: f.lineHeight });
  const textNode = (x: number, y: number, fill: string) => (
    <Text x={x} y={y} width={m.width} align="center" text={text} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={f.lineHeight} fill={fill} listening={false} />
  );

  if (el.shape === "rounded") {
    const w = m.width + 70;
    const h = m.height + 44;
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} fill={bg} cornerRadius={30} listening={false} {...softShadow} />
          {textNode(35, 22, fg)}
        </>
      ),
    };
  }
  const diag = Math.sqrt(m.width ** 2 + m.height ** 2) / 2;

  if (el.shape === "ring" || el.shape === "sticker") {
    const R = diag + 44;
    const d = R * 2;
    const border = el.shape === "sticker" ? 16 : 0;
    const gp = { fillLinearGradientStartPoint: { x: -R, y: -R }, fillLinearGradientEndPoint: { x: R, y: R }, fillLinearGradientColorStops: [0, stops[0], 0.5, stops[1], 1, stops[2]] };
    return {
      w: d,
      h: d,
      node: (
        <>
          {border > 0 && <Circle x={R} y={R} radius={R} fill="#FFFFFF" listening={false} {...softShadow} />}
          <Circle x={R} y={R} radius={R - border} {...gp} listening={false} {...(border ? {} : { shadowColor: stops[1], shadowOpacity: 0.45, shadowBlur: 34, shadowOffsetY: 10 })} />
          {el.shape === "ring" && <Circle x={R} y={R} radius={R - 16} stroke="rgba(255,255,255,0.55)" strokeWidth={3} listening={false} />}
          {textNode(R - m.width / 2, R - m.height / 2 + size * 0.03, "#FFFFFF")}
        </>
      ),
    };
  }

  const R = el.shape === "burst" ? diag / 0.8 + 18 : diag + 40;
  const d = R * 2;
  let shape: ReactNode;
  if (el.shape === "burst") {
    shape = <Star x={R} y={R} numPoints={22} innerRadius={R * 0.84} outerRadius={R} fill={bg} listening={false} {...softShadow} />;
  } else if (el.shape === "seal") {
    shape = (
      <>
        <Star x={R} y={R} numPoints={34} innerRadius={R * 0.92} outerRadius={R} fill={bg} lineJoin="round" listening={false} {...softShadow} />
        <Circle x={R} y={R} radius={R * 0.8} stroke={withAlpha(fg, 0.6)} strokeWidth={3} dash={[8, 7]} listening={false} />
      </>
    );
  } else {
    shape = (
      <>
        <Circle x={R} y={R} radius={R} fill={bg} listening={false} {...softShadow} />
        <Circle x={R} y={R} radius={R - 14} stroke={withAlpha(fg, 0.5)} strokeWidth={3} listening={false} />
      </>
    );
  }
  return {
    w: d,
    h: d,
    node: (
      <>
        {shape}
        {textNode(R - m.width / 2, R - m.height / 2 + size * 0.03, fg)}
      </>
    ),
  };
}

/* ================================================================== faixa */

function renderRibbon(el: RibbonEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const gradient = el.style === "gradient";
  const bg = solid(el.bg === "none" ? "primary" : el.bg, p);
  const fg = gradient ? "#FFFFFF" : solid(el.color, p, bg);
  const text = (el.text || " ").toUpperCase();
  const w = (ctx.canvasW * 1.6) / el.scale;
  let size = 60;
  let m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: 1 });
  const visible = (ctx.canvasW * 0.9) / el.scale;
  if (el.style === "band" && m.width > visible) {
    size = (size * visible) / m.width;
    m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: 1 });
  }
  const py = 60 * 0.36;
  const h = m.height + py * 2;
  const fillProps = gradient ? gradProps(w, h, [...gradStops(p), gradStops(p)[0]], "x") : { fill: bg };

  if (el.style === "band") {
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} {...fillProps} listening={false} {...softShadow} />
          <Text x={(w - m.width) / 2} y={py} text={text} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={1} fill={fg} listening={false} />
        </>
      ),
    };
  }
  const sep = "   •   ";
  const unit = measure(text + sep, { family: f.family, weight: f.weight, size, lineHeight: 1 }).width;
  const k = Math.ceil(w / 2 / unit) + 1;
  const x0 = w / 2 - m.width / 2 - k * unit;
  const repeated = Array.from({ length: k * 2 + 2 }, () => text).join(sep);
  return {
    w,
    h,
    node: (
      <>
        <Rect width={w} height={h} {...fillProps} listening={false} {...softShadow} />
        {!gradient && (
          <>
            <Rect y={7} width={w} height={2.5} fill={withAlpha(fg, 0.45)} listening={false} />
            <Rect y={h - 9.5} width={w} height={2.5} fill={withAlpha(fg, 0.45)} listening={false} />
          </>
        )}
        <Text x={x0} y={py} text={repeated} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={1} fill={fg} listening={false} wrap="none" />
      </>
    ),
  };
}

/* ================================================================== botão */

function iconNode(name: keyof typeof CANVAS_ICONS, size: number, color: string, x: number, y: number, sw = 2.3) {
  const s = size / 24;
  return (
    <Group x={x} y={y} scaleX={s} scaleY={s} listening={false}>
      {CANVAS_ICONS[name].map((d, i) => (
        <Path key={i} data={d} stroke={color} strokeWidth={sw} lineCap="round" lineJoin="round" listening={false} />
      ))}
    </Group>
  );
}

function renderCta(el: CtaEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const stops = gradStops(p);
  const f = fontOf(el.font, ctx.skin);
  const weight = el.font === "montserrat" ? "900" : f.weight;
  const text = el.style === "link" ? el.text || " " : (el.text || " ").toUpperCase();

  if (el.style === "link") {
    // sticker de link do Instagram: card branco, ícone e texto em degradê
    const size = 44;
    const m = measure(text, { family: "Inter", weight: "800", size, lineHeight: 1 });
    const icon = el.icon !== "none" ? el.icon : "link";
    const iconSize = 46;
    const padX = 34;
    const gap = 16;
    const w = padX * 2 + iconSize + gap + m.width;
    const h = m.height + 52;
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} cornerRadius={24} fill="#FFFFFF" listening={false} {...softShadow} />
          {iconNode(icon, iconSize, stops[1], padX, (h - iconSize) / 2, 2.6)}
          <Text
            x={padX + iconSize + gap}
            y={(h - m.height) / 2 + 2}
            text={text}
            fontFamily="Inter"
            fontStyle="800"
            fontSize={size}
            lineHeight={1}
            {...gradProps(m.width, m.height, stops, "x")}
            listening={false}
          />
        </>
      ),
    };
  }

  const isGrad = el.style === "gradient";
  const isGlass = el.style === "glass";
  const outline = el.style === "outline";
  const bg = isGlass ? "rgba(14,14,20,0.46)" : outline ? null : isGrad ? stops[1] : solid(el.bg === "none" ? "primary" : el.bg, p);
  const fg = isGrad || isGlass || outline ? solid(el.color === "auto" ? "light" : el.color, p) : solid(el.color, p, bg as string);
  const size = 42;
  const m = measure(text, { family: f.family, weight, size, lineHeight: 1, letterSpacing: 1 });
  const hasIcon = el.icon !== "none";
  const iconSize = size * 1.1;
  const bubble = isGrad && hasIcon ? iconSize + 30 : 0;
  const padX = 44;
  const padY = 30;
  const gap = hasIcon ? 20 : 0;
  const h = Math.max(m.height, iconSize) + padY * 2;
  const leftPad = bubble ? (h - bubble) / 2 + 2 : padX;
  const iconW = bubble || (hasIcon ? iconSize : 0);
  const w = leftPad + iconW + gap + m.width + padX;
  return {
    w,
    h,
    node: (
      <>
        <Rect
          width={w}
          height={h}
          {...(isGrad ? gradProps(w, h, stops, "x") : { fill: bg ?? undefined })}
          stroke={outline ? fg : isGlass ? "rgba(255,255,255,0.6)" : undefined}
          strokeWidth={outline ? 5 : isGlass ? 2.5 : 0}
          cornerRadius={h / 2}
          listening={false}
          shadowColor={isGrad ? stops[1] : "#000"}
          shadowOpacity={outline ? 0 : isGrad ? 0.45 : 0.22}
          shadowBlur={isGrad ? 30 : 26}
          shadowOffsetY={isGrad ? 10 : 9}
        />
        {bubble > 0 && <Circle x={leftPad + bubble / 2} y={h / 2} radius={bubble / 2} fill="#FFFFFF" listening={false} />}
        {hasIcon &&
          iconNode(
            el.icon as keyof typeof CANVAS_ICONS,
            iconSize * (bubble ? 0.78 : 1),
            bubble ? stops[1] : fg,
            bubble ? leftPad + (bubble - iconSize * 0.78) / 2 : leftPad,
            (h - iconSize * (bubble ? 0.78 : 1)) / 2,
          )}
        <Text x={leftPad + iconW + gap} y={(h - m.height) / 2 + 2} text={text} fontFamily={f.family} fontStyle={weight} fontSize={size} letterSpacing={1} lineHeight={1} fill={fg} listening={false} />
      </>
    ),
  };
}

/* ================================================================== lista */

function renderList(el: ListEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const weight = el.font === "montserrat" ? "800" : f.weight;
  const items = el.text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!items.length) {
    if (!ctx.interactive) return { w: 1, h: 1, node: null };
    return placeholder("LISTA", 360, 120, p);
  }
  const size = 40;
  const bg = resolveColor(el.bg, p);

  if (el.style === "table") return renderTable(items, el, ctx);

  if (el.style === "chips" || el.style === "glass") {
    const isGlass = el.style === "glass";
    const chipBg = isGlass ? "rgba(14,14,20,0.46)" : (bg ?? p.primary);
    const fg = isGlass ? "#FFFFFF" : solid(el.color, p, chipBg);
    const padX = 30;
    const padY = 17;
    const gap = 14;
    const maxW = (ctx.canvasW * 0.92) / el.scale;
    const chips = items.map((t) => {
      const m = measure(t, { family: f.family, weight, size, lineHeight: 1 });
      return { t, w: m.width + padX * 2, h: m.height + padY * 2 };
    });
    const rows: (typeof chips)[] = [[]];
    let rowW = 0;
    for (const c of chips) {
      if (rows[rows.length - 1].length && rowW + gap + c.w > maxW) {
        rows.push([]);
        rowW = 0;
      }
      rows[rows.length - 1].push(c);
      rowW += (rowW ? gap : 0) + c.w;
    }
    const rowWidths = rows.map((r) => r.reduce((a, c) => a + c.w, 0) + gap * (r.length - 1));
    const w = Math.max(...rowWidths);
    const chipH = chips[0].h;
    const h = rows.length * chipH + (rows.length - 1) * gap;
    return {
      w,
      h,
      node: (
        <>
          {rows.map((r, ri) => {
            let x = el.align === "left" ? 0 : (w - rowWidths[ri]) / 2;
            return r.map((c, ci) => {
              const node = (
                <Group key={`${ri}-${ci}`} x={x} y={ri * (chipH + gap)} listening={false}>
                  <Rect
                    width={c.w}
                    height={c.h}
                    fill={chipBg}
                    stroke={isGlass ? "rgba(255,255,255,0.42)" : undefined}
                    strokeWidth={isGlass ? 2 : 0}
                    cornerRadius={c.h / 2}
                    shadowColor="#000"
                    shadowOpacity={0.16}
                    shadowBlur={18}
                    shadowOffsetY={6}
                  />
                  <Text x={padX} y={padY + 1} text={c.t} fontFamily={f.family} fontStyle={weight} fontSize={size} lineHeight={1} fill={fg} />
                </Group>
              );
              x += c.w + gap;
              return node;
            });
          })}
        </>
      ),
    };
  }

  const against = bg ?? ctx.base;
  const fg = solid(el.color, p, against);
  const accent = legible(solid(el.accent === "none" ? "accent" : el.accent, p, against), against, fg, 1.6);
  const rowH = size * 1.55;
  const iconR = size * 0.42;
  const markerW = el.style === "checks" ? iconR * 2 + 18 : size * 0.7;
  const measured = items.map((t) => measure(t, { family: f.family, weight, size, lineHeight: 1 }));
  const contentW = Math.max(...measured.map((m) => m.width)) + markerW;
  const padX = bg ? 40 : 0;
  const padY = bg ? 26 : 0;
  const w = contentW + padX * 2;
  const h = items.length * rowH + padY * 2 - (rowH - size * 1.1);
  const onAccent = solid("auto", p, accent);
  return {
    w,
    h,
    node: (
      <>
        {bg && <Rect width={w} height={h} fill={bg} cornerRadius={34} listening={false} />}
        {items.map((t, i) => {
          const y = padY + i * rowH;
          const rowW = measured[i].width + markerW;
          const x = el.align === "center" ? padX + (contentW - rowW) / 2 : padX;
          return (
            <Group key={i} x={x} y={y} listening={false}>
              {el.style === "checks" ? (
                <>
                  <Circle x={iconR} y={size * 0.52} radius={iconR} fill={accent} />
                  <Group x={iconR - iconR * 0.62} y={size * 0.52 - iconR * 0.62} scaleX={(iconR * 1.24) / 24} scaleY={(iconR * 1.24) / 24}>
                    <Path data={CHECK_PATH} stroke={onAccent} strokeWidth={3.6} lineCap="round" lineJoin="round" />
                  </Group>
                </>
              ) : (
                <Circle x={size * 0.2} y={size * 0.52} radius={size * 0.13} fill={accent} />
              )}
              <Text x={markerW} y={2} text={t} fontFamily={f.family} fontStyle={weight} fontSize={size} lineHeight={1} fill={fg} shadowColor="#000" shadowOpacity={bg ? 0 : 0.35} shadowBlur={10} />
            </Group>
          );
        })}
      </>
    ),
  };
}

/* ================================================================== stickers "de celular" */

/** Notificação estilo iPhone */
function renderNotify(el: NotifyEl, ctx: RenderCtx): Rendered {
  const g = glass(el.theme);
  const stops = gradStops(ctx.palette);
  const W = 900;
  const pad = 30;
  const icon = 92;
  const gap = 24;
  const textW = W - pad * 2 - icon - gap;
  const app = (el.app || "Oferta").toUpperCase();
  const mApp = measure(app, { family: UI_FONT.family, weight: UI_FONT.semibold, size: 26, lineHeight: 1, letterSpacing: 1 });
  const mTime = measure(el.time || "agora", { family: UI_FONT.family, weight: UI_FONT.regular, size: 26, lineHeight: 1 });
  const mTitle = measure(el.title || " ", { family: UI_FONT.family, weight: UI_FONT.bold, size: 38, lineHeight: 1.2, width: textW });
  const mText = el.text ? measure(el.text, { family: UI_FONT.family, weight: UI_FONT.regular, size: 34, lineHeight: 1.28, width: textW }) : { height: 0 };
  const contentH = mApp.height + 14 + mTitle.height + (el.text ? 6 + mText.height : 0);
  const h = Math.max(icon, contentH) + pad * 2;
  const tx = pad + icon + gap;
  const logo = ctx.logo;
  let iconContent: ReactNode;
  if (logo) {
    const r = Math.min((icon - 16) / logo.width, (icon - 16) / logo.height);
    iconContent = (
      <>
        <Rect x={pad} y={pad} width={icon} height={icon} cornerRadius={24} fill="#FFFFFF" stroke="rgba(0,0,0,0.06)" strokeWidth={2} listening={false} />
        <KImage image={logo} x={pad + (icon - logo.width * r) / 2} y={pad + (icon - logo.height * r) / 2} width={logo.width * r} height={logo.height * r} listening={false} />
      </>
    );
  } else {
    const letter = (el.app || "E").trim().charAt(0).toUpperCase() || "E";
    iconContent = (
      <>
        <Rect x={pad} y={pad} width={icon} height={icon} cornerRadius={24} {...gradProps(icon, icon, stops)} fillLinearGradientStartPoint={{ x: pad, y: pad }} fillLinearGradientEndPoint={{ x: pad + icon, y: pad + icon }} listening={false} />
        <Text x={pad} y={pad} width={icon} height={icon} align="center" verticalAlign="middle" text={letter} fontFamily="Sora" fontStyle="800" fontSize={48} fill="#FFFFFF" listening={false} />
      </>
    );
  }
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={46} fill={g.fill} stroke={g.stroke} strokeWidth={g.strokeWidth} listening={false} {...softShadow} />
        {iconContent}
        <Text x={tx} y={pad} text={app} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={26} letterSpacing={1} lineHeight={1} fill={g.muted} listening={false} />
        <Text x={W - pad - mTime.width} y={pad} text={el.time || "agora"} fontFamily={UI_FONT.family} fontStyle={UI_FONT.regular} fontSize={26} lineHeight={1} fill={g.muted} listening={false} />
        <Text x={tx} y={pad + mApp.height + 14} width={textW} text={el.title || " "} fontFamily={UI_FONT.family} fontStyle={UI_FONT.bold} fontSize={38} lineHeight={1.2} fill={g.text} wrap="word" listening={false} />
        {el.text && (
          <Text x={tx} y={pad + mApp.height + 14 + mTitle.height + 6} width={textW} text={el.text} fontFamily={UI_FONT.family} fontStyle={UI_FONT.regular} fontSize={34} lineHeight={1.28} fill={g.text} opacity={0.9} wrap="word" listening={false} />
        )}
      </>
    ),
  };
}

/** Conversa: pergunta do cliente (cinza) + resposta da loja (degradê) */
function renderChat(el: ChatEl, ctx: RenderCtx): Rendered {
  const stops = gradStops(ctx.palette);
  const accent = el.accent === "auto" || el.accent === "none" ? null : solid(el.accent, ctx.palette);
  const replyStops = accent && el.accent !== "primary" ? [accent, accent] : stops;
  const W = 880;
  const maxBubble = 680;
  const size = 40;
  const padX = 34;
  const padY = 24;
  const bubble = (text: string) => {
    const one = measure(text || " ", { family: UI_FONT.family, weight: UI_FONT.semibold, size, lineHeight: 1.25 });
    const width = Math.min(maxBubble - padX * 2, one.width);
    const m = measure(text || " ", { family: UI_FONT.family, weight: UI_FONT.semibold, size, lineHeight: 1.25, width: Math.ceil(width) + 1 });
    return { tw: Math.ceil(width) + 1, w: Math.ceil(width) + 1 + padX * 2, h: m.height + padY * 2 };
  };
  const a = el.ask ? bubble(el.ask) : null;
  const r = el.reply ? bubble(el.reply) : null;
  const gap = 18;
  const h = (a?.h ?? 0) + (r?.h ?? 0) + (a && r ? gap : 0) + 34;
  const ry = (a?.h ?? 0) + (a && r ? gap : 0);
  return {
    w: W,
    h,
    node: (
      <>
        {a && (
          <Group listening={false}>
            <Rect width={a.w} height={a.h} cornerRadius={[40, 40, 40, 12]} fill="#E9E9EE" {...softShadow} />
            <Text x={padX} y={padY} width={a.tw} text={el.ask} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={size} lineHeight={1.25} fill="#111114" wrap="word" />
          </Group>
        )}
        {r && (
          <Group x={W - r.w} y={ry} listening={false}>
            <Rect width={r.w} height={r.h} cornerRadius={[40, 40, 12, 40]} {...gradProps(r.w, r.h, replyStops)} shadowColor={replyStops[1]} shadowOpacity={0.4} shadowBlur={26} shadowOffsetY={8} />
            <Text x={padX} y={padY} width={r.tw} text={el.reply} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={size} lineHeight={1.25} fill="#FFFFFF" wrap="word" />
            <Text x={r.w - 70} y={r.h + 6} text="Lida" fontFamily={UI_FONT.family} fontStyle={UI_FONT.regular} fontSize={24} fill="rgba(255,255,255,0.85)" shadowColor="#000" shadowOpacity={0.4} shadowBlur={6} />
          </Group>
        )}
      </>
    ),
  };
}

/** Barra de estoque */
function renderStock(el: StockEl, ctx: RenderCtx): Rendered {
  const g = glass(el.theme);
  const stops = el.accent === "primary" || el.accent === "auto" ? gradStops(ctx.palette) : [solid(el.accent, ctx.palette), solid(el.accent, ctx.palette)];
  const W = 820;
  const pad = 36;
  const pct = Math.max(0, Math.min(100, el.percent));
  const label = `🔥 ${el.text || "Últimas unidades"}`;
  const right = (el.caption || "{n}% vendido").replace("{n}", String(Math.round(pct)));
  const mL = measure(label, { family: UI_FONT.family, weight: UI_FONT.bold, size: 38, lineHeight: 1 });
  const mR = measure(right, { family: UI_FONT.family, weight: UI_FONT.semibold, size: 28, lineHeight: 1 });
  const barH = 26;
  const h = pad * 2 + mL.height + 26 + barH;
  const barW = W - pad * 2;
  const fillW = Math.max(barH, (barW * pct) / 100);
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={40} fill={g.fill} stroke={g.stroke} strokeWidth={g.strokeWidth} listening={false} {...softShadow} />
        <Text x={pad} y={pad} text={label} fontFamily={UI_FONT.family} fontStyle={UI_FONT.bold} fontSize={38} lineHeight={1} fill={g.text} listening={false} />
        <Text x={W - pad - mR.width} y={pad + (mL.height - mR.height) / 2} text={right} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={28} lineHeight={1} fill={g.muted} listening={false} />
        <Rect x={pad} y={pad + mL.height + 26} width={barW} height={barH} cornerRadius={barH / 2} fill={g.track} listening={false} />
        <Rect x={pad} y={pad + mL.height + 26} width={fillW} height={barH} cornerRadius={barH / 2} {...gradProps(fillW, barH, stops, "x")} shadowColor={stops[1]} shadowOpacity={0.5} shadowBlur={14} listening={false} />
      </>
    ),
  };
}

/** Contagem regressiva estilo sticker do Instagram */
function renderCountdown(el: CountdownEl, ctx: RenderCtx): Rendered {
  const g = glass(el.theme);
  const stops = gradStops(ctx.palette);
  const groups = (el.time || "23:59:59").split(":").map((s) => s.trim()).filter(Boolean);
  const units = groups.length === 3 ? ["horas", "min", "seg"] : groups.length === 4 ? ["dias", "horas", "min", "seg"] : groups.length === 2 ? ["min", "seg"] : [];
  const digit = 92;
  const boxW = 74;
  const boxH = 112;
  const boxGap = 8;
  const colonW = 34;
  const groupW = (s: string) => s.length * boxW + (s.length - 1) * boxGap;
  const rowW = groups.reduce((a, s) => a + groupW(s), 0) + colonW * (groups.length - 1);
  const label = (el.label || " ").toUpperCase();
  const mLabel = measure(label, { family: UI_FONT.family, weight: "800", size: 32, lineHeight: 1, letterSpacing: 3 });
  const pad = 40;
  const W = Math.max(rowW, mLabel.width) + pad * 2;
  const unitsH = units.length ? 40 : 0;
  const h = pad + mLabel.height + 26 + boxH + unitsH + pad - 6;
  const boxFill = el.theme === "light" ? "#F1F1F5" : "rgba(255,255,255,0.14)";
  const digitColor = el.theme === "light" ? "#111114" : "#FFFFFF";
  let x = (W - rowW) / 2;
  const y0 = pad + mLabel.height + 26;
  const nodes: ReactNode[] = [];
  groups.forEach((s, gi) => {
    const gx = x;
    for (let i = 0; i < s.length; i++) {
      const bx = x + i * (boxW + boxGap);
      nodes.push(
        <Group key={`${gi}-${i}`} listening={false}>
          <Rect x={bx} y={y0} width={boxW} height={boxH} cornerRadius={16} fill={boxFill} />
          <Text x={bx} y={y0} width={boxW} height={boxH} align="center" verticalAlign="middle" text={s[i]} fontFamily="Sora" fontStyle="800" fontSize={digit} fill={digitColor} />
        </Group>,
      );
    }
    x += groupW(s);
    if (units[gi]) {
      nodes.push(
        <Text key={`u${gi}`} x={gx} y={y0 + boxH + 12} width={groupW(s)} align="center" text={units[gi]} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={24} fill={g.muted} listening={false} />,
      );
    }
    if (gi < groups.length - 1) {
      nodes.push(<Text key={`c${gi}`} x={x} y={y0} width={colonW} height={boxH} align="center" verticalAlign="middle" text=":" fontFamily="Sora" fontStyle="800" fontSize={70} fill={el.theme === "light" ? "#B5B5C0" : "rgba(255,255,255,0.6)"} listening={false} />);
      x += colonW;
    }
  });
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={44} fill={g.fill} stroke={g.stroke} strokeWidth={g.strokeWidth} listening={false} {...softShadow} />
        <Text
          x={(W - mLabel.width) / 2}
          y={pad}
          text={label}
          fontFamily={UI_FONT.family}
          fontStyle="800"
          fontSize={32}
          letterSpacing={3}
          lineHeight={1}
          {...(el.theme === "light" ? gradProps(mLabel.width, mLabel.height, stops, "x") : { fill: "#FFFFFF" })}
          listening={false}
        />
        {nodes}
      </>
    ),
  };
}

/** Tabela de preços: "nome | valor" por linha, em card de vidro */
function renderTable(items: string[], el: ListEl, ctx: RenderCtx): Rendered {
  const stops = gradStops(ctx.palette);
  const card = el.bg === "none" ? glass("glass") : el.bg === "light" ? glass("light") : glass("dark");
  const W = 900;
  const padX = 44;
  const padY = 32;
  const rowH = 96;
  const rows = items.map((t) => {
    const [l, ...r] = t.split("|");
    return { left: l.trim(), right: r.join("|").trim() };
  });
  const h = padY * 2 + rows.length * rowH - 8;
  const priceStops = card.text === "#111114" ? stops : [stops[0], "#FFFFFF"];
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={40} fill={card.fill} stroke={card.stroke} strokeWidth={card.strokeWidth} listening={false} {...softShadow} />
        {rows.map((r, i) => {
          const y = padY + i * rowH;
          const mR = measure(r.right || " ", { family: "Inter", weight: "800", size: 46, lineHeight: 1 });
          const leftMax = W - padX * 2 - mR.width - 24;
          const mL = measure(r.left || " ", { family: UI_FONT.family, weight: UI_FONT.semibold, size: 42, lineHeight: 1 });
          const ls = Math.min(42, (42 * leftMax) / Math.max(1, mL.width));
          return (
            <Group key={i} listening={false}>
              {i > 0 && <Rect x={padX} y={y - 4} width={W - padX * 2} height={2} fill={card.track} />}
              <Text x={padX} y={y + (rowH - 8 - ls) / 2} text={r.left} fontFamily={UI_FONT.family} fontStyle={UI_FONT.semibold} fontSize={ls} lineHeight={1} fill={card.text} />
              {r.right && (
                <Text
                  x={W - padX - mR.width}
                  y={y + (rowH - 8 - 46) / 2}
                  text={r.right}
                  fontFamily="Inter"
                  fontStyle="800"
                  fontSize={46}
                  lineHeight={1}
                  {...gradProps(mR.width, 46, priceStops, "x")}
                />
              )}
            </Group>
          );
        })}
      </>
    ),
  };
}

/** Enquete estilo Instagram: pergunta + duas opções */
function renderPoll(el: PollEl, ctx: RenderCtx): Rendered {
  const stops = gradStops(ctx.palette);
  const W = 820;
  const pad = 38;
  const q = (el.question || " ").trim();
  const mQ = measure(q, { family: UI_FONT.family, weight: "800", size: 46, lineHeight: 1.2, width: W - pad * 2 });
  const optH = 104;
  const gap = 18;
  const qH = mQ.height + 34;
  const h = qH + pad + optH * 2 + gap + pad;
  const opt = (label: string, y: number, i: number) => {
    const m = measure(label || " ", { family: UI_FONT.family, weight: "800", size: 40, lineHeight: 1 });
    return (
      <Group key={i} y={y} listening={false}>
        <Rect x={pad} width={W - pad * 2} height={optH} cornerRadius={24} fill="#F2F2F6" />
        <Text
          x={pad}
          y={(optH - m.height) / 2 + 2}
          width={W - pad * 2}
          align="center"
          text={label}
          fontFamily={UI_FONT.family}
          fontStyle="800"
          fontSize={40}
          lineHeight={1}
          {...gradProps(W - pad * 2, 40, stops, "x")}
        />
      </Group>
    );
  };
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={40} fill="#FFFFFF" listening={false} {...softShadow} />
        <Rect width={W} height={qH + pad - 6} cornerRadius={[40, 40, 0, 0]} {...gradProps(W, qH, stops, "x")} listening={false} />
        <Text x={pad} y={pad - 4} width={W - pad * 2} align="center" text={q} fontFamily={UI_FONT.family} fontStyle="800" fontSize={46} lineHeight={1.2} fill="#FFFFFF" wrap="word" listening={false} />
        {opt(el.a, qH + pad + 4, 0)}
        {opt(el.b, qH + pad + 4 + optH + gap, 1)}
      </>
    ),
  };
}

/** Caixinha de perguntas estilo Instagram */
function renderQuestion(el: QuestionEl, ctx: RenderCtx): Rendered {
  const stops = gradStops(ctx.palette);
  const W = 800;
  const pad = 40;
  const t = (el.title || " ").trim();
  const mT = measure(t, { family: UI_FONT.family, weight: "800", size: 46, lineHeight: 1.2, width: W - pad * 2 });
  const fieldH = 110;
  const h = pad + mT.height + 30 + fieldH + pad;
  return {
    w: W,
    h,
    node: (
      <>
        <Rect width={W} height={h} cornerRadius={40} {...gradProps(W, h, stops)} listening={false} shadowColor={stops[1]} shadowOpacity={0.35} shadowBlur={34} shadowOffsetY={12} />
        <Text x={pad} y={pad} width={W - pad * 2} align="center" text={t} fontFamily={UI_FONT.family} fontStyle="800" fontSize={46} lineHeight={1.2} fill="#FFFFFF" wrap="word" listening={false} />
        <Rect x={pad} y={pad + mT.height + 30} width={W - pad * 2} height={fieldH} cornerRadius={26} fill="rgba(255,255,255,0.94)" listening={false} />
        <Text
          x={pad}
          y={pad + mT.height + 30}
          width={W - pad * 2}
          height={fieldH}
          align="center"
          verticalAlign="middle"
          text={el.placeholder || "Digite algo..."}
          fontFamily={UI_FONT.family}
          fontStyle={UI_FONT.semibold}
          fontSize={36}
          fill="#9A9AA6"
          listening={false}
        />
      </>
    ),
  };
}

/* ================================================================== emoji, png, logo */

function renderEmoji(el: EmojiEl): Rendered {
  const size = 140;
  return {
    w: size * 1.15,
    h: size * 1.15,
    node: <Text text={el.char} fontSize={size} fontFamily={EMOJI_FONT} width={size * 1.15} align="center" y={size * 0.05} listening={false} />,
  };
}

function renderImage(el: ImageEl, ctx: RenderCtx): Rendered {
  const img = ctx.images[el.src];
  if (!img) return { w: el.w, h: el.h, node: <Rect width={el.w} height={el.h} fill="rgba(255,255,255,0.15)" listening={false} /> };
  return { w: el.w, h: el.h, node: <KImage image={img} width={el.w} height={el.h} listening={false} /> };
}

function renderLogo(el: LogoEl, ctx: RenderCtx): Rendered {
  const img = ctx.logo;
  if (!img) {
    if (!ctx.interactive) return { w: 1, h: 1, node: null };
    return placeholder("SUA LOGO", 320, 140, ctx.palette);
  }
  const max = 320;
  const r = Math.min(max / img.width, max / img.height);
  const lw = img.width * r;
  const lh = img.height * r;
  const pad = el.plate ? 30 : 0;
  return {
    w: lw + pad * 2,
    h: lh + pad * 2,
    node: (
      <>
        {el.plate && <Rect width={lw + pad * 2} height={lh + pad * 2} fill="#FFFFFF" cornerRadius={28} listening={false} {...softShadow} />}
        <KImage image={img} x={pad} y={pad} width={lw} height={lh} listening={false} />
      </>
    ),
  };
}

function placeholder(label: string, w: number, h: number, p: Palette): Rendered {
  return {
    w,
    h,
    node: (
      <>
        <Rect width={w} height={h} stroke={p.light} strokeWidth={4} dash={[14, 10]} cornerRadius={20} fill="rgba(0,0,0,0.25)" listening={false} />
        <Text width={w} height={h} align="center" verticalAlign="middle" text={label} fontFamily="Inter" fontStyle="800" fontSize={34} fill={p.light} listening={false} />
      </>
    ),
  };
}

export function renderEl(el: El, ctx: RenderCtx): Rendered {
  switch (el.kind) {
    case "headline":
      return renderHeadline(el, ctx);
    case "price":
      return renderPrice(el, ctx);
    case "badge":
      return renderBadge(el, ctx);
    case "ribbon":
      return renderRibbon(el, ctx);
    case "cta":
      return renderCta(el, ctx);
    case "list":
      return renderList(el, ctx);
    case "emoji":
      return renderEmoji(el);
    case "image":
      return renderImage(el, ctx);
    case "logo":
      return renderLogo(el, ctx);
    case "notify":
      return renderNotify(el, ctx);
    case "chat":
      return renderChat(el, ctx);
    case "stock":
      return renderStock(el, ctx);
    case "countdown":
      return renderCountdown(el, ctx);
    case "poll":
      return renderPoll(el, ctx);
    case "question":
      return renderQuestion(el, ctx);
  }
}
