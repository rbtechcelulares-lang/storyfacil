"use client";

import Konva from "konva";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Group, Image as KImage, Layer, Line, Rect, Stage, Text, Transformer } from "react-konva";
import { solid, withAlpha, type Palette } from "@/lib/colors";
import { backgroundColors } from "@/lib/palette";
import { frameFor } from "@/lib/templates";
import type { Skin } from "@/lib/skins";
import { FORMATS, type CellView, type Design, type El, type FormatId } from "@/lib/types";
import { displayEl } from "@/lib/vars";
import { renderEl, type RenderCtx } from "./renderers";

Konva.dragDistance = 5;
Konva.hitOnDragEnabled = true;

type Pinch =
  | { kind: "el"; id: string; node: Konva.Node; d0: number; a0: number; s0: number; r0: number }
  | { kind: "photo"; index: number; d0: number; z0: number; z: number };

function fingers(evt: TouchEvent) {
  const [a, b] = [evt.touches[0], evt.touches[1]];
  const dx = b.clientX - a.clientX;
  const dy = b.clientY - a.clientY;
  return { d: Math.hypot(dx, dy) || 1, ang: (Math.atan2(dy, dx) * 180) / Math.PI, mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2 };
}

const normAngle = (r: number) => ((((r + 180) % 360) + 360) % 360) - 180;

export type WatermarkCfg = { opacity: number; size: number; position: "center" | "corner" | "tile" };

export type DesignStageProps = {
  design: Design;
  format: FormatId;
  palette: Palette;
  skin: Skin;
  vars: Record<string, string>;
  /** fotos (posição 0 = principal; demais = colagem) */
  photos: (HTMLImageElement | null)[];
  logo: HTMLImageElement | null;
  images: Record<string, HTMLImageElement>;
  watermark: WatermarkCfg;
  /** largura na tela, em px */
  displayWidth: number;
  interactive?: boolean;
  selectedId?: string | null;
  fontsKey?: number;
  onSelect?: (id: string | null) => void;
  onElementChange?: (id: string, patch: Partial<El>) => void;
  /** `live` = durante o gesto (não grava no histórico) */
  onCellChange?: (index: number, patch: Partial<CellView>, live?: boolean) => void;
  onEditText?: (id: string) => void;
  onEmptyPhotoClick?: (index: number) => void;
};

const BRAND = "#FF2D6F";

export const DesignStage = forwardRef<Konva.Stage, DesignStageProps>(function DesignStage(props, ref) {
  const { design, format, palette: p, skin, vars, photos, logo, images, watermark, displayWidth, interactive = false, selectedId } = props;
  const { w: W, h: H } = FORMATS[format];
  const scale = displayWidth / W;
  const elLayer = useRef<Konva.Layer>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const pinch = useRef<Pinch | null>(null);
  const stageNode = useRef<Konva.Stage | null>(null);
  const touchedEl = useRef<string | null>(null);
  const [guides, setGuides] = useState<{ v: boolean; h: boolean; dragging: boolean }>({ v: false, h: false, dragging: false });

  const bg = backgroundColors(design.layout === "cover" ? "dark" : design.bg, p);
  const base = design.layout === "cover" ? p.dark : bg.base;

  const ctx: RenderCtx = useMemo(
    () => ({ palette: p, skin, base, canvasW: W, canvasH: H, logo, images, interactive }),
    [p, skin, base, W, H, logo, images, interactive],
  );

  const shown = useMemo(() => design.elements.map((el) => displayEl(el, vars, skin)), [design.elements, vars, skin]);

  // liga o transformer ao elemento selecionado
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selectedId ? elLayer.current?.findOne(`#el-${selectedId}`) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, shown, props.fontsKey, format]);

  const selectedEl = shown.find((e) => e.id === selectedId);

  /* ---------- foto ---------- */
  const [fx0, fy0, fx1, fy1] = frameFor(design.layout, format, design.frame);
  const fx = fx0 * W;
  const fy = fy0 * H;
  const fw = (fx1 - fx0) * W;
  const fh = (fy1 - fy0) * H;

  const count = design.collage ?? 1;
  const cells = collageCells(fx, fy, fw, fh, count, count > 1 ? 12 : 0);
  const view = (i: number): CellView => (i === 0 ? design.photo : design.cells?.[i] ?? { zoom: 1, dx: 0, dy: 0 });

  const photoNode = (
    <>
      {count > 1 && <Rect x={fx} y={fy} width={fw} height={fh} fill="#FFFFFF" listening={false} />}
      {cells.map((c, i) => (
        <PhotoCell
          key={i}
          img={photos[i] ?? null}
          cell={c}
          view={view(i)}
          index={i}
          single={count === 1}
          interactive={interactive}
          palette={p}
          dimEmpty={design.layout === "cover" && count === 1}
          lightFrame={design.layout === "card" || count > 1}
          onChange={props.onCellChange}
          onEmpty={props.onEmptyPhotoClick}
          onTouch={() => props.onSelect?.(null)}
        />
      ))}
    </>
  );

  const radius = 44;
  const clipFunc = (c: Konva.Context) => {
    c.beginPath();
    if (design.layout === "card") {
      roundRectPath(c, fx, fy, fw, fh, radius);
    } else if (design.layout === "arch") {
      archPath(c, fx, fy, fw, fh);
    } else {
      c.rect(fx, fy, fw, fh);
    }
    c.closePath();
  };

  const shadeNode =
    design.shade > 0 ? (
      design.layout === "cover" ? (
        <Rect
          width={W}
          height={H}
          listening={false}
          fillLinearGradientStartPoint={{ x: 0, y: 0 }}
          fillLinearGradientEndPoint={{ x: 0, y: H }}
          fillLinearGradientColorStops={[
            0,
            `rgba(0,0,0,${design.shade * 0.7})`,
            0.32,
            `rgba(0,0,0,${design.shade * 0.22})`,
            0.5,
            `rgba(0,0,0,${design.shade * 0.3})`,
            1,
            `rgba(0,0,0,${Math.min(0.92, design.shade * 1.25)})`,
          ]}
        />
      ) : (
        <Rect x={fx} y={fy} width={fw} height={fh} fill={`rgba(0,0,0,${design.shade * 0.6})`} listening={false} />
      )
    ) : null;

  /* ---------- marca d'água ---------- */
  let wmNode: React.ReactNode = null;
  if (design.watermark && logo) {
    const ratio = logo.height / logo.width;
    const op = watermark.opacity;
    if (watermark.position === "center") {
      const lw = W * 0.55 * watermark.size;
      wmNode = <KImage image={logo} x={(W - lw) / 2} y={(H - lw * ratio) / 2} width={lw} height={lw * ratio} opacity={op} listening={false} />;
    } else if (watermark.position === "corner") {
      const lw = W * 0.2 * watermark.size;
      const bottom = format === "story" ? H * 0.875 : H - 44;
      wmNode = <KImage image={logo} x={W - lw - 44} y={bottom - lw * ratio} width={lw} height={lw * ratio} opacity={op} listening={false} />;
    } else {
      const lw = W * 0.2 * watermark.size;
      const lh = lw * ratio;
      const stepX = lw * 1.9;
      const stepY = Math.max(lh * 2.4, lw * 0.9);
      const tiles: React.ReactNode[] = [];
      let row = 0;
      for (let y = -H * 0.3; y < H * 1.3; y += stepY, row++) {
        for (let x = -W * 0.3 + (row % 2) * (stepX / 2); x < W * 1.3; x += stepX) {
          tiles.push(<KImage key={`${x}-${y}`} image={logo} x={x} y={y} width={lw} height={lh} listening={false} />);
        }
      }
      wmNode = (
        <Group opacity={op} rotation={-24} x={W / 2} y={H / 2} offsetX={W / 2} offsetY={H / 2} listening={false}>
          {tiles}
        </Group>
      );
    }
  }

  /* ---------- molduras ---------- */
  let frameDecor: React.ReactNode = null;
  if (design.layout === "card") {
    frameDecor = (
      <Rect
        x={fx - 10}
        y={fy - 10}
        width={fw + 20}
        height={fh + 20}
        cornerRadius={radius + 10}
        fill="#FFFFFF"
        shadowColor="#000"
        shadowOpacity={0.35}
        shadowBlur={40}
        shadowOffsetY={16}
        listening={false}
      />
    );
  } else if (design.layout === "arch") {
    frameDecor = (
      <Group listening={false}>
        <Rect
          sceneFunc={(c, shape) => {
            c.beginPath();
            archPath(c, fx - 18, fy - 18, fw + 36, fh + 36);
            c.closePath();
            c.fillStrokeShape(shape);
          }}
          stroke={solid("primary", p)}
          strokeWidth={4}
        />
      </Group>
    );
  } else if (design.layout === "split") {
    frameDecor = null;
  }

  const splitBar =
    design.layout === "split" ? <Rect x={0} y={fy + fh - 6} width={W} height={12} fill={p.primary} listening={false} /> : null;

  /* ---------- eventos ---------- */
  const deselect = (e: Konva.KonvaEventObject<Event>) => {
    const t = e.target;
    if (t === t.getStage() || t.getLayer()?.name() === "bg-layer") {
      touchedEl.current = null;
      props.onSelect?.(null);
    }
  };

  /* ---------- dois dedos: pinça aumenta/diminui e torcer gira (igual stories/Canva) ---------- */
  const live = useRef({ selectedId, cells, photos, scale, view, onElementChange: props.onElementChange, onCellChange: props.onCellChange });
  useEffect(() => {
    live.current = { selectedId, cells, photos, scale, view, onElementChange: props.onElementChange, onCellChange: props.onCellChange };
  });

  useEffect(() => {
    if (!interactive) return;
    const container = stageNode.current?.container();
    if (!container) return;

    // o 2º dedo pode cair fora da arte (tela pequena): vale se algum dedo começou nela
    const start = (evt: TouchEvent) => {
      if (evt.touches.length !== 2) return;
      const onArt = Array.from(evt.touches).some((t) => container.contains(t.target as globalThis.Node));
      if (!onArt) return;
      const L = live.current;
      const f = fingers(evt);
      const id = touchedEl.current ?? L.selectedId ?? null;
      const node = id ? elLayer.current?.findOne(`#el-${id}`) : null;
      if (node && id) {
        evt.preventDefault();
        if (node.isDragging()) node.stopDrag();
        node.draggable(false);
        pinch.current = { kind: "el", id, node, d0: f.d, a0: f.ang, s0: node.scaleX(), r0: node.rotation() };
        return;
      }
      const rect = container.getBoundingClientRect();
      const px = (f.mx - rect.left) / L.scale;
      const py = (f.my - rect.top) / L.scale;
      const idx = L.cells.findIndex((c) => px >= c.x && px <= c.x + c.w && py >= c.y && py <= c.y + c.h);
      if (idx >= 0 && L.photos[idx]) {
        evt.preventDefault();
        stageNode.current?.find("Image").forEach((n) => {
          if (n.isDragging()) n.stopDrag();
        });
        const z0 = L.view(idx).zoom;
        L.onCellChange?.(idx, { zoom: z0 }); // grava no histórico: desfazer volta para antes do gesto
        pinch.current = { kind: "photo", index: idx, d0: f.d, z0, z: z0 };
      }
    };

    const move = (evt: TouchEvent) => {
      const pc = pinch.current;
      if (!pc || evt.touches.length < 2) return;
      evt.preventDefault();
      const f = fingers(evt);
      if (pc.kind === "el") {
        const sc = Math.max(0.15, Math.min(5, (pc.s0 * f.d) / pc.d0));
        let r = pc.r0 + normAngle(f.ang - pc.a0);
        for (const snap of [0, 90, -90, 180, -180]) if (Math.abs(normAngle(r) - snap) < 4) r = snap;
        pc.node.scaleX(sc);
        pc.node.scaleY(sc);
        pc.node.rotation(r);
        trRef.current?.forceUpdate();
        pc.node.getLayer()?.batchDraw();
      } else {
        pc.z = Math.max(1, Math.min(3, (pc.z0 * f.d) / pc.d0));
        live.current.onCellChange?.(pc.index, { zoom: pc.z }, true);
      }
    };

    const end = (evt: TouchEvent) => {
      const pc = pinch.current;
      if (!pc || evt.touches.length >= 2) return;
      pinch.current = null;
      if (pc.kind === "el") {
        pc.node.draggable(true);
        live.current.onElementChange?.(pc.id, { scale: pc.node.scaleX(), rotation: pc.node.rotation(), moved: true });
      }
    };

    document.addEventListener("touchstart", start, { passive: false });
    document.addEventListener("touchmove", move, { passive: false });
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", end);
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", end);
    };
  }, [interactive]);

  return (
    <Stage
      ref={(st) => {
        stageNode.current = st;
        if (typeof ref === "function") ref(st);
        else if (ref) ref.current = st;
      }}
      width={displayWidth}
      height={displayWidth * (H / W)}
      scaleX={scale}
      scaleY={scale}
      onMouseDown={deselect}
      onTouchStart={(e) => {
        if (e.evt.touches.length < 2) deselect(e);
      }}
      listening={interactive}
    >
      <Layer name="bg-layer" listening={interactive}>
        <Rect
          width={W}
          height={H}
          fillLinearGradientStartPoint={{ x: 0, y: 0 }}
          fillLinearGradientEndPoint={{ x: W, y: H }}
          fillLinearGradientColorStops={[0, bg.from, 1, bg.to]}
          onClick={() => props.onSelect?.(null)}
          onTap={() => props.onSelect?.(null)}
        />
        {frameDecor}
        <Group clipFunc={design.layout === "cover" ? undefined : clipFunc}>
          {photoNode}
          {shadeNode}
        </Group>
        {splitBar}
        {wmNode}
      </Layer>

      <Layer ref={elLayer} key={props.fontsKey} listening={interactive}>
        {shown.map((el) => (
          <ElementNode
            key={el.id}
            el={el}
            ctx={ctx}
            W={W}
            H={H}
            interactive={interactive}
            onSelect={props.onSelect}
            onChange={props.onElementChange}
            onEditText={props.onEditText}
            setGuides={setGuides}
            onTouched={(id) => (touchedEl.current = id)}
          />
        ))}
        {interactive && (
          <Transformer
            ref={trRef}
            rotateEnabled
            keepRatio
            flipEnabled={false}
            enabledAnchors={selectedEl?.kind === "ribbon" ? [] : ["top-left", "top-right", "bottom-left", "bottom-right"]}
            anchorSize={22}
            anchorCornerRadius={11}
            anchorStroke={BRAND}
            anchorStrokeWidth={2.5}
            anchorFill="#FFFFFF"
            borderStroke={BRAND}
            borderStrokeWidth={2}
            rotateAnchorOffset={34}
            rotationSnaps={[0, 90, 180, 270]}
            rotationSnapTolerance={4}
            padding={6}
            ignoreStroke
            boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 40 || Math.abs(newBox.height) < 20 ? oldBox : newBox)}
          />
        )}
      </Layer>

      {interactive && guides.dragging && (
        <Layer listening={false}>
          {format === "story" && (
            <>
              <Rect width={W} height={H * 0.12} fill="rgba(255,45,111,0.10)" />
              <Rect y={H * 0.885} width={W} height={H * 0.115} fill="rgba(255,45,111,0.10)" />
              <Text x={24} y={H * 0.12 - 40} text="área do perfil (evite)" fontSize={26} fontFamily="Montserrat" fontStyle="700" fill="rgba(255,255,255,0.8)" />
              <Text x={24} y={H * 0.885 + 14} text="área da resposta (evite)" fontSize={26} fontFamily="Montserrat" fontStyle="700" fill="rgba(255,255,255,0.8)" />
            </>
          )}
          {guides.v && <Line points={[W / 2, 0, W / 2, H]} stroke={BRAND} strokeWidth={3} dash={[16, 10]} />}
          {guides.h && <Line points={[0, H / 2, W, H / 2]} stroke={BRAND} strokeWidth={3} dash={[16, 10]} />}
        </Layer>
      )}
    </Stage>
  );
});

function ElementNode({
  el,
  ctx,
  W,
  H,
  interactive,
  onSelect,
  onChange,
  onEditText,
  setGuides,
  onTouched,
}: {
  el: El;
  ctx: RenderCtx;
  W: number;
  H: number;
  interactive: boolean;
  onSelect?: (id: string | null) => void;
  onChange?: (id: string, patch: Partial<El>) => void;
  onEditText?: (id: string) => void;
  setGuides: (g: { v: boolean; h: boolean; dragging: boolean }) => void;
  onTouched?: (id: string) => void;
}) {
  const r = useMemo(() => renderEl(el, ctx), [el, ctx]);
  if (r.node === null) return null;
  const isRibbon = el.kind === "ribbon";
  const snap = 14;
  return (
    <Group
      id={`el-${el.id}`}
      x={el.x * W}
      y={el.y * H}
      offsetX={r.w / 2}
      offsetY={r.h / 2}
      scaleX={el.scale}
      scaleY={el.scale}
      rotation={el.rotation}
      opacity={el.opacity ?? 1}
      draggable={interactive && !el.locked}
      onMouseDown={(e) => {
        e.cancelBubble = true;
        onSelect?.(el.id);
      }}
      onTouchStart={(e) => {
        onTouched?.(el.id);
        // com 2 dedos o palco cuida do gesto de girar/aumentar
        if (e.evt.touches.length < 2) {
          e.cancelBubble = true;
          onSelect?.(el.id);
        }
      }}
      onDblClick={() => onEditText?.(el.id)}
      onDblTap={() => onEditText?.(el.id)}
      onDragStart={() => setGuides({ v: false, h: false, dragging: true })}
      onDragMove={(e) => {
        const n = e.target;
        let v = false;
        let h = false;
        if (isRibbon) n.x(el.x * W);
        else if (Math.abs(n.x() - W / 2) < snap) {
          n.x(W / 2);
          v = true;
        }
        if (Math.abs(n.y() - H / 2) < snap) {
          n.y(H / 2);
          h = true;
        }
        setGuides({ v, h, dragging: true });
      }}
      onDragEnd={(e) => {
        setGuides({ v: false, h: false, dragging: false });
        const n = e.target;
        onChange?.(el.id, { x: n.x() / W, y: n.y() / H, moved: true });
      }}
      onTransformEnd={(e) => {
        const n = e.target;
        const s = Math.abs(n.scaleX());
        onChange?.(el.id, { x: n.x() / W, y: n.y() / H, scale: s, rotation: n.rotation(), moved: true });
      }}
    >
      {/* área de toque invisível */}
      <Rect width={r.w} height={r.h} fill="rgba(0,0,0,0)" />
      {r.node}
    </Group>
  );
}

function roundRectPath(c: Konva.Context, x: number, y: number, w: number, h: number, r: number) {
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
}

function archPath(c: Konva.Context, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  c.moveTo(x, y + r);
  c.arc(x + r, y + r, r, Math.PI, 0, false);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.lineTo(x, y + r);
}

type Cell = { x: number; y: number; w: number; h: number };

/** Divide o quadro da foto em 1, 2, 3, 4 ou 6 células (colagem). */
export function collageCells(x: number, y: number, w: number, h: number, n: number, gap: number): Cell[] {
  const tall = h >= w * 0.95;
  const grid = (cols: number, rows: number): Cell[] => {
    const cw = (w - gap * (cols - 1)) / cols;
    const ch = (h - gap * (rows - 1)) / rows;
    const out: Cell[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: x + c * (cw + gap), y: y + r * (ch + gap), w: cw, h: ch });
    return out;
  };
  if (n <= 1) return [{ x, y, w, h }];
  if (n === 2) return tall ? grid(1, 2) : grid(2, 1);
  if (n === 3) {
    if (tall) {
      const th = (h - gap) * 0.56;
      const bw = (w - gap) / 2;
      return [
        { x, y, w, h: th },
        { x, y: y + th + gap, w: bw, h: h - th - gap },
        { x: x + bw + gap, y: y + th + gap, w: bw, h: h - th - gap },
      ];
    }
    const lw = (w - gap) * 0.56;
    const rh = (h - gap) / 2;
    return [
      { x, y, w: lw, h },
      { x: x + lw + gap, y, w: w - lw - gap, h: rh },
      { x: x + lw + gap, y: y + rh + gap, w: w - lw - gap, h: rh },
    ];
  }
  if (n === 4) return grid(2, 2);
  return tall ? grid(2, 3) : grid(3, 2);
}

function PhotoCell({
  img,
  cell,
  view,
  index,
  single,
  interactive,
  palette: p,
  dimEmpty,
  lightFrame,
  onChange,
  onEmpty,
  onTouch,
}: {
  img: HTMLImageElement | null;
  cell: Cell;
  view: CellView;
  index: number;
  single: boolean;
  interactive: boolean;
  palette: Palette;
  dimEmpty: boolean;
  lightFrame: boolean;
  onChange?: (index: number, patch: Partial<CellView>) => void;
  onEmpty?: (index: number) => void;
  onTouch?: () => void;
}) {
  const { x: fx, y: fy, w: fw, h: fh } = cell;
  if (!img) {
    const textColor = lightFrame ? "#71717A" : withAlpha(p.light, 0.85);
    return (
      <Group onClick={() => onEmpty?.(index)} onTap={() => onEmpty?.(index)}>
        <Rect x={fx} y={fy} width={fw} height={fh} fill={lightFrame ? "#F1F1F4" : withAlpha(p.light, dimEmpty ? 0.04 : 0.14)} />
        {interactive && (
          <>
            <Rect
              x={fx + 18}
              y={fy + 18}
              width={fw - 36}
              height={fh - 36}
              stroke={lightFrame ? "#A1A1AA" : withAlpha(p.light, 0.55)}
              strokeWidth={4}
              dash={[18, 14]}
              cornerRadius={24}
            />
            <Text
              x={fx}
              y={fy + fh / 2 - (single ? 60 : 44)}
              width={fw}
              align="center"
              text={single ? "📷\nToque para adicionar sua foto" : `＋\nFoto ${index + 1}`}
              fontFamily="Inter"
              fontStyle="800"
              fontSize={single ? Math.min(46, fw / 14) : Math.min(40, fw / 6)}
              lineHeight={1.4}
              fill={textColor}
            />
          </>
        )}
      </Group>
    );
  }
  const s = Math.max(fw / img.width, fh / img.height) * Math.max(1, view.zoom);
  const iw = img.width * s;
  const ih = img.height * s;
  const clampX = (v: number) => Math.min(fx, Math.max(fx + fw - iw, v));
  const clampY = (v: number) => Math.min(fy, Math.max(fy + fh - ih, v));
  const x = clampX(fx + fw / 2 - iw / 2 + view.dx * fw);
  const y = clampY(fy + fh / 2 - ih / 2 + view.dy * fh);
  return (
    <Group clipX={fx} clipY={fy} clipWidth={fw} clipHeight={fh}>
      <KImage
        image={img}
        x={x}
        y={y}
        width={iw}
        height={ih}
        draggable={interactive}
        onDragMove={(e) => {
          const n = e.target;
          n.x(clampX(n.x()));
          n.y(clampY(n.y()));
        }}
        onDragEnd={(e) => {
          const n = e.target;
          onChange?.(index, { dx: (n.x() + iw / 2 - (fx + fw / 2)) / fw, dy: (n.y() + ih / 2 - (fy + fh / 2)) / fh });
        }}
        onMouseDown={onTouch}
        onTouchStart={onTouch}
      />
    </Group>
  );
}
