"use client";

import type { ReactNode } from "react";
import { Circle, Group, Image as KImage, Line, Path, Rect, Star, Text } from "react-konva";
import { contrast, resolveColor, shade, solid, withAlpha, type Palette } from "@/lib/colors";
import { BODY_FONT, BODY_FONT_LIGHT } from "@/lib/fonts";
import { autoBreak, measure } from "@/lib/measure";
import { splitPrice } from "@/lib/money";
import { CANVAS_ICONS, CHECK_PATH } from "@/lib/canvasIcons";
import type { Skin } from "@/lib/skins";
import { fontOf } from "@/lib/vars";
import type {
  BadgeEl,
  CtaEl,
  El,
  EmojiEl,
  HeadlineEl,
  ImageEl,
  ListEl,
  LogoEl,
  PriceEl,
  RibbonEl,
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

/** cor de destaque legível sobre `against` (senão cai para `fallback`) */
function legible(c: string, against: string, fallback: string, min = 2.2) {
  return contrast(c, against) >= min ? c : fallback;
}

/* ------------------------------------------------------------------ título */

function renderHeadline(el: HeadlineEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const text = (el.uppercase ? el.text.toUpperCase() : el.text) || " ";
  const ls = el.letterSpacing ?? 0;
  const lh = f.lineHeight;
  let size = el.size;
  const opts = () => ({ family: f.family, weight: f.weight, size, letterSpacing: ls, lineHeight: lh });
  let m = measure(text, opts());
  const boxed = el.style === "box" || el.style === "highlight";
  const padX = boxed ? size * 0.32 : el.style === "outline" ? size * 0.05 : 0;
  const maxW = (ctx.canvasW * 0.94) / el.scale - padX * 2;
  if (m.width > maxW) {
    size = (size * maxW) / m.width;
    m = measure(text, opts());
  }
  const px = boxed ? size * 0.32 : el.style === "outline" ? size * 0.05 : 0;
  const py = el.style === "box" ? size * 0.16 : el.style === "highlight" ? size * 0.06 : el.style === "outline" ? size * 0.05 : 0;
  const w = m.width + px * 2;
  const h = m.height + py * 2;
  const bg = resolveColor(el.bg, p) ?? p.primary;
  const against = boxed ? bg : ctx.base;
  const color = solid(el.color, p, against);

  const textNode = (
    <Text
      x={px}
      y={py}
      width={m.width}
      text={text}
      fontFamily={f.family}
      fontStyle={f.weight}
      fontSize={size}
      lineHeight={lh}
      letterSpacing={ls}
      align={el.align}
      fill={el.style === "outline" ? undefined : color}
      fillEnabled={el.style !== "outline"}
      stroke={el.style === "outline" ? color : undefined}
      strokeWidth={el.style === "outline" ? Math.max(2, size * 0.028) : 0}
      shadowColor={el.style === "shadow" || el.style === "plain" ? "#000" : undefined}
      shadowOpacity={el.style === "shadow" ? 0.55 : el.style === "plain" ? 0.25 : 0}
      shadowBlur={el.style === "shadow" ? size * 0.25 : size * 0.12}
      shadowOffsetY={el.style === "shadow" ? size * 0.05 : size * 0.02}
      listening={false}
    />
  );

  let back: ReactNode = null;
  if (el.style === "box") {
    back = <Rect width={w} height={h} fill={bg} cornerRadius={size * 0.14} listening={false} />;
  } else if (el.style === "highlight") {
    const lineH = size * lh;
    back = (
      <>
        {m.lines.map((l, i) => {
          const lw = l.width + px * 2;
          const x = el.align === "left" ? 0 : el.align === "right" ? w - lw : (w - lw) / 2;
          return (
            <Rect
              key={i}
              x={x}
              y={py + i * lineH - size * 0.02}
              width={lw}
              height={lineH + size * 0.04}
              fill={bg}
              cornerRadius={size * 0.1}
              listening={false}
            />
          );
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
        {textNode}
      </>
    ),
  };
}

/* ------------------------------------------------------------------ preço */

function priceRow(price: string, family: string, weight: string, S: number, color: string) {
  const parts = splitPrice(price);
  if (!parts) {
    const m = measure(price, { family, weight, size: S * 0.62, lineHeight: 1 });
    return {
      w: m.width,
      h: m.height,
      node: (x: number, y: number) => (
        <Text x={x} y={y} text={price} fontFamily={family} fontStyle={weight} fontSize={S * 0.62} lineHeight={1} fill={color} listening={false} />
      ),
    };
  }
  const small = S * 0.36;
  const mp = measure(parts.prefix, { family, weight, size: small, lineHeight: 1 });
  const mi = measure(parts.int, { family, weight, size: S, lineHeight: 1 });
  const mc = parts.cents ? measure(parts.cents, { family, weight, size: small, lineHeight: 1 }) : { width: 0, height: 0 };
  const gap = S * 0.06;
  const w = mp.width + gap + mi.width + (parts.cents ? gap * 0.5 + mc.width : 0);
  const h = mi.height;
  const topOff = S * 0.1;
  return {
    w,
    h,
    node: (x: number, y: number) => (
      <>
        <Text x={x} y={y + topOff} text={parts.prefix} fontFamily={family} fontStyle={weight} fontSize={small} lineHeight={1} fill={color} listening={false} />
        <Text x={x + mp.width + gap} y={y} text={parts.int} fontFamily={family} fontStyle={weight} fontSize={S} lineHeight={1} fill={color} listening={false} />
        {parts.cents && (
          <Text
            x={x + mp.width + gap + mi.width + gap * 0.5}
            y={y + topOff}
            text={parts.cents}
            fontFamily={family}
            fontStyle={weight}
            fontSize={small}
            lineHeight={1}
            fill={color}
            listening={false}
          />
        )}
      </>
    ),
  };
}

type Line_ = { w: number; h: number; draw: (x: number, y: number) => ReactNode };

function smallLine(text: string, size: number, color: string, opts: { strike?: boolean; ls?: number; light?: boolean } = {}): Line_ {
  const fnt = opts.light ? BODY_FONT_LIGHT : BODY_FONT;
  const m = measure(text, { family: fnt.family, weight: fnt.weight, size, letterSpacing: opts.ls ?? 0, lineHeight: 1.15 });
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
        fontStyle={fnt.weight}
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

function renderPrice(el: PriceEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const bg = resolveColor(el.bg, p);
  const against = bg ?? ctx.base;
  const fg = solid(el.color, p, against);
  const accent = el.accent === "auto" ? fg : legible(solid(el.accent, p, against), against, fg);

  const hasAny = el.price || el.label || el.oldPrice || el.installments;
  if (!hasAny) {
    if (!ctx.interactive) return { w: 1, h: 1, node: null };
    return placeholder("PREÇO", 360, 160, p);
  }

  if (el.style === "pill") return pricePill(el, ctx, f.family, f.weight, accent, fg);
  if (el.style === "circle") return priceCircle(el, ctx, f.family, f.weight, solid(el.bg === "none" ? "accent" : el.bg, p), fg, accent);

  const S = el.style === "tag" ? 120 : 150;
  const rows: Line_[] = [];
  if (el.label) rows.push(smallLine(el.label.toUpperCase(), 34, fg, { ls: 3 }));
  if (el.oldPrice) rows.push(smallLine(el.oldPrice, 38, withAlphaHex(fg, 0.8), { strike: true, light: true }));
  if (el.price) {
    const r = priceRow(el.price, f.family, f.weight, S, accent);
    rows.push({ w: r.w, h: r.h, draw: r.node });
  }
  if (el.installments) rows.push(smallLine(el.installments, 34, fg, { light: true }));

  const gap = 10;
  const innerW = Math.max(...rows.map((r) => r.w));
  const innerH = rows.reduce((a, r) => a + r.h, 0) + gap * (rows.length - 1);
  const isTag = el.style === "tag";
  const notch = isTag ? 70 : 0;
  const padX = bg ? 48 : 0;
  const padY = bg ? 30 : 0;
  const w = innerW + padX * 2 + notch;
  const h = innerH + padY * 2;
  let y = padY;
  const content = rows.map((r, i) => {
    const node = <Group key={i}>{r.draw(notch + padX + (innerW - r.w) / 2, y)}</Group>;
    y += r.h + gap;
    return node;
  });

  let back: ReactNode = null;
  if (bg && isTag) {
    back = (
      <>
        <Line points={[notch, 0, w, 0, w, h, notch, h, 0, h / 2]} closed fill={bg} lineJoin="round" listening={false} shadowColor="#000" shadowOpacity={0.25} shadowBlur={24} shadowOffsetY={8} />
        <Circle x={notch * 0.62} y={h / 2} radius={11} fill={shade(bg, -0.3)} listening={false} />
      </>
    );
  } else if (bg) {
    back = <Rect width={w} height={h} fill={bg} cornerRadius={36} listening={false} shadowColor="#000" shadowOpacity={0.2} shadowBlur={24} shadowOffsetY={8} />;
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

function withAlphaHex(hex: string, a: number) {
  return withAlpha(hex, a);
}

function pricePill(el: PriceEl, ctx: RenderCtx, family: string, weight: string, accent: string, fg: string): Rendered {
  const p = ctx.palette;
  const bg = resolveColor(el.bg, p) ?? p.light;
  const S = 112;
  const main = el.price ? priceRow(el.price, family, weight, S, accent) : null;
  const top = el.oldPrice || el.label ? smallLine([el.label, el.oldPrice].filter(Boolean).join(" ").toUpperCase(), 32, p.light, { strike: !!el.oldPrice && !el.label, light: true }) : null;
  const bottom = el.installments ? smallLine(el.installments, 32, p.light, { light: true }) : null;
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
  const chipBg = withAlpha(p.dark, 0.88);
  return {
    w,
    h,
    node: (
      <>
        <Rect x={(w - pillW) / 2} y={pillY} width={pillW} height={pillH} fill={bg} cornerRadius={pillH / 2} listening={false} shadowColor="#000" shadowOpacity={0.25} shadowBlur={26} shadowOffsetY={8} />
        {main?.node((w - main.w) / 2, pillY + padY)}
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
  void fg;
}

function priceCircle(el: PriceEl, ctx: RenderCtx, family: string, weight: string, bg: string, fg: string, accent: string): Rendered {
  const p = ctx.palette;
  const textC = solid(el.color, p, bg);
  const acc = el.accent === "auto" ? textC : legible(accent, bg, textC);
  const rows: Line_[] = [];
  if (el.label) rows.push(smallLine(el.label.toUpperCase(), 30, textC, { ls: 2 }));
  if (el.oldPrice) rows.push(smallLine(el.oldPrice, 32, withAlpha(textC, 0.8), { strike: true, light: true }));
  if (el.price) {
    const r = priceRow(el.price, family, weight, 104, acc);
    rows.push({ w: r.w, h: r.h, draw: r.node });
  }
  if (el.installments) {
    const t = autoBreak(el.installments.replace(/^ou /, ""), 14);
    rows.push(smallLine(t, 28, textC, { light: true }));
  }
  const gap = 6;
  const innerW = Math.max(...rows.map((r) => r.w));
  const innerH = rows.reduce((a, r) => a + r.h, 0) + gap * (rows.length - 1);
  const R = Math.sqrt((innerW / 2) ** 2 + (innerH / 2) ** 2) * 0.93 + 26;
  const d = R * 2;
  let y = (d - innerH) / 2;
  return {
    w: d,
    h: d,
    node: (
      <>
        <Circle x={R} y={R} radius={R} fill={bg} listening={false} shadowColor="#000" shadowOpacity={0.25} shadowBlur={24} shadowOffsetY={8} />
        <Circle x={R} y={R} radius={R - 14} stroke={withAlpha(textC, 0.45)} strokeWidth={3} dash={[10, 8]} listening={false} />
        {rows.map((r, i) => {
          const node = <Group key={i}>{r.draw((d - r.w) / 2, y)}</Group>;
          y += r.h + gap;
          return node;
        })}
      </>
    ),
  };
  void fg;
}

/* ------------------------------------------------------------------ selo */

function renderBadge(el: BadgeEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const bg = solid(el.bg === "none" ? "accent" : el.bg, p);
  const fg = solid(el.color, p, bg);
  const text = autoBreak((el.text || " ").toUpperCase(), 10);
  const size = 62;
  const m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: f.lineHeight });
  const textNode = (x: number, y: number) => (
    <Text x={x} y={y} width={m.width} align="center" text={text} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={f.lineHeight} fill={fg} listening={false} />
  );
  const shadow = { shadowColor: "#000", shadowOpacity: 0.28, shadowBlur: 26, shadowOffsetY: 8 };

  if (el.shape === "rounded") {
    const w = m.width + 70;
    const h = m.height + 44;
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} fill={bg} cornerRadius={28} listening={false} {...shadow} />
          {textNode(35, 22)}
        </>
      ),
    };
  }
  const diag = Math.sqrt(m.width ** 2 + m.height ** 2) / 2;
  const R = el.shape === "burst" ? diag / 0.8 + 18 : diag + 40;
  const d = R * 2;
  let shape: ReactNode;
  if (el.shape === "burst") {
    shape = <Star x={R} y={R} numPoints={22} innerRadius={R * 0.84} outerRadius={R} fill={bg} listening={false} {...shadow} />;
  } else if (el.shape === "seal") {
    shape = (
      <>
        <Star x={R} y={R} numPoints={34} innerRadius={R * 0.92} outerRadius={R} fill={bg} lineJoin="round" listening={false} {...shadow} />
        <Circle x={R} y={R} radius={R * 0.8} stroke={withAlpha(fg, 0.6)} strokeWidth={3} dash={[8, 7]} listening={false} />
      </>
    );
  } else {
    shape = (
      <>
        <Circle x={R} y={R} radius={R} fill={bg} listening={false} {...shadow} />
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
        {textNode(R - m.width / 2, R - m.height / 2 + size * 0.03)}
      </>
    ),
  };
}

/* ------------------------------------------------------------------ faixa */

function renderRibbon(el: RibbonEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const bg = solid(el.bg === "none" ? "primary" : el.bg, p);
  const fg = solid(el.color, p, bg);
  const text = (el.text || " ").toUpperCase();
  const w = (ctx.canvasW * 1.6) / el.scale;
  let size = 64;
  let m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: 1 });
  const visible = (ctx.canvasW * 0.9) / el.scale;
  if (el.style === "band" && m.width > visible) {
    size = (size * visible) / m.width;
    m = measure(text, { family: f.family, weight: f.weight, size, lineHeight: 1 });
  }
  const py = 64 * 0.34;
  const h = m.height + py * 2;
  const shadow = { shadowColor: "#000", shadowOpacity: 0.3, shadowBlur: 20, shadowOffsetY: 6 };

  if (el.style === "band") {
    return {
      w,
      h,
      node: (
        <>
          <Rect width={w} height={h} fill={bg} listening={false} {...shadow} />
          <Text x={(w - m.width) / 2} y={py} text={text} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={1} fill={fg} listening={false} />
        </>
      ),
    };
  }
  // fita: texto repetido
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
        <Rect width={w} height={h} fill={bg} listening={false} {...shadow} />
        <Rect y={7} width={w} height={2.5} fill={withAlpha(fg, 0.5)} listening={false} />
        <Rect y={h - 9.5} width={w} height={2.5} fill={withAlpha(fg, 0.5)} listening={false} />
        <Text x={x0} y={py} text={repeated} fontFamily={f.family} fontStyle={f.weight} fontSize={size} lineHeight={1} fill={fg} listening={false} wrap="none" />
      </>
    ),
  };
}

/* ------------------------------------------------------------------ botão */

function renderCta(el: CtaEl, ctx: RenderCtx): Rendered {
  const p = ctx.palette;
  const f = fontOf(el.font, ctx.skin);
  const weight = el.font === "montserrat" ? "900" : f.weight;
  const glass = el.style === "glass";
  const outline = el.style === "outline";
  const bg = glass ? withAlpha("#000000", 0.38) : outline ? null : solid(el.bg === "none" ? "primary" : el.bg, p);
  const fg = glass || outline ? solid(el.color === "auto" ? "light" : el.color, p) : solid(el.color, p, bg as string);
  const text = (el.text || " ").toUpperCase();
  const size = 44;
  const m = measure(text, { family: f.family, weight, size, lineHeight: 1, letterSpacing: 1 });
  const icon = el.icon !== "none" ? CANVAS_ICONS[el.icon] : null;
  const iconSize = size * 1.15;
  const padX = 44;
  const padY = 30;
  const gap = icon ? 20 : 0;
  const w = padX * 2 + (icon ? iconSize + gap : 0) + m.width;
  const h = Math.max(m.height, iconSize) + padY * 2;
  const s = iconSize / 24;
  return {
    w,
    h,
    node: (
      <>
        <Rect
          width={w}
          height={h}
          fill={bg ?? undefined}
          stroke={outline || glass ? fg : undefined}
          strokeWidth={outline ? 5 : glass ? 3 : 0}
          cornerRadius={h / 2}
          listening={false}
          shadowColor="#000"
          shadowOpacity={outline ? 0 : 0.28}
          shadowBlur={22}
          shadowOffsetY={7}
        />
        {icon && (
          <Group x={padX} y={(h - iconSize) / 2} scaleX={s} scaleY={s} listening={false}>
            {icon.map((d, i) => (
              <Path key={i} data={d} stroke={fg} strokeWidth={2.3} lineCap="round" lineJoin="round" listening={false} />
            ))}
          </Group>
        )}
        <Text
          x={padX + (icon ? iconSize + gap : 0)}
          y={(h - m.height) / 2 + 2}
          text={text}
          fontFamily={f.family}
          fontStyle={weight}
          fontSize={size}
          letterSpacing={1}
          lineHeight={1}
          fill={fg}
          listening={false}
        />
      </>
    ),
  };
}

/* ------------------------------------------------------------------ lista */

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
  const size = 42;
  const bg = resolveColor(el.bg, p);

  if (el.style === "chips") {
    const chipBg = bg ?? p.primary;
    const fg = solid(el.color, p, chipBg);
    const padX = 30;
    const padY = 16;
    const gap = 14;
    const maxW = (ctx.canvasW * 0.92) / el.scale;
    const chips = items.map((t) => {
      const m = measure(t, { family: f.family, weight, size, lineHeight: 1 });
      return { t, w: m.width + padX * 2, h: m.height + padY * 2, tw: m.width };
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
                  <Rect width={c.w} height={c.h} fill={chipBg} cornerRadius={c.h / 2} shadowColor="#000" shadowOpacity={0.2} shadowBlur={14} shadowOffsetY={4} />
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
        {bg && <Rect width={w} height={h} fill={bg} cornerRadius={30} listening={false} />}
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

/* ------------------------------------------------------------------ emoji, png, logo */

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
        {el.plate && <Rect width={lw + pad * 2} height={lh + pad * 2} fill="#FFFFFF" cornerRadius={28} listening={false} shadowColor="#000" shadowOpacity={0.2} shadowBlur={20} />}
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
        <Text width={w} height={h} align="center" verticalAlign="middle" text={label} fontFamily="Montserrat" fontStyle="800" fontSize={34} fill={p.light} listening={false} />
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
  }
}
