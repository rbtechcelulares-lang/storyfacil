"use client";

import Konva from "konva";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Group, Image as KImage, Layer, Line, Rect, Stage, Text, Transformer } from "react-konva";
import { solid, withAlpha, type Palette } from "@/lib/colors";
import { backgroundColors } from "@/lib/palette";
import { frameFor } from "@/lib/templates";
import type { Skin } from "@/lib/skins";
import { FORMATS, type Design, type El, type FormatId } from "@/lib/types";
import { displayEl } from "@/lib/vars";
import { renderEl, type RenderCtx } from "./renderers";

Konva.dragDistance = 5;

export type WatermarkCfg = { opacity: number; size: number; position: "center" | "corner" | "tile" };

export type DesignStageProps = {
  design: Design;
  format: FormatId;
  palette: Palette;
  skin: Skin;
  vars: Record<string, string>;
  photo: HTMLImageElement | null;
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
  onPhotoChange?: (patch: Partial<Design["photo"]>) => void;
  onEditText?: (id: string) => void;
  onEmptyPhotoClick?: () => void;
};

const BRAND = "#FF2D6F";

export const DesignStage = forwardRef<Konva.Stage, DesignStageProps>(function DesignStage(props, ref) {
  const { design, format, palette: p, skin, vars, photo, logo, images, watermark, displayWidth, interactive = false, selectedId } = props;
  const { w: W, h: H } = FORMATS[format];
  const scale = displayWidth / W;
  const elLayer = useRef<Konva.Layer>(null);
  const trRef = useRef<Konva.Transformer>(null);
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

  let photoNode: React.ReactNode = null;
  if (photo) {
    const s = Math.max(fw / photo.width, fh / photo.height) * Math.max(1, design.photo.zoom);
    const iw = photo.width * s;
    const ih = photo.height * s;
    const clampX = (x: number) => Math.min(fx, Math.max(fx + fw - iw, x));
    const clampY = (y: number) => Math.min(fy, Math.max(fy + fh - ih, y));
    const x = clampX(fx + fw / 2 - iw / 2 + design.photo.dx * fw);
    const y = clampY(fy + fh / 2 - ih / 2 + design.photo.dy * fh);
    photoNode = (
      <KImage
        image={photo}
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
          props.onPhotoChange?.({
            dx: (n.x() + iw / 2 - (fx + fw / 2)) / fw,
            dy: (n.y() + ih / 2 - (fy + fh / 2)) / fh,
          });
        }}
        onMouseDown={() => props.onSelect?.(null)}
        onTouchStart={() => props.onSelect?.(null)}
      />
    );
  } else {
    photoNode = (
      <Group onClick={props.onEmptyPhotoClick} onTap={props.onEmptyPhotoClick}>
        <Rect x={fx} y={fy} width={fw} height={fh} fill={withAlpha(p.light, design.layout === "cover" ? 0.04 : 0.14)} />
        {interactive && (
          <>
            <Rect
              x={fx + 24}
              y={fy + 24}
              width={fw - 48}
              height={fh - 48}
              stroke={design.layout === "card" ? "#A1A1AA" : withAlpha(p.light, 0.55)}
              strokeWidth={4}
              dash={[18, 14]}
              cornerRadius={28}
            />
            <Text
              x={fx}
              y={fy + fh / 2 - 60}
              width={fw}
              align="center"
              text={"📷\nToque para adicionar sua foto"}
              fontFamily="Montserrat"
              fontStyle="800"
              fontSize={Math.min(46, fw / 14)}
              lineHeight={1.4}
              fill={design.layout === "card" ? "#71717A" : withAlpha(p.light, 0.85)}
            />
          </>
        )}
      </Group>
    );
  }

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
    if (t === t.getStage() || t.getLayer()?.name() === "bg-layer") props.onSelect?.(null);
  };

  return (
    <Stage
      ref={ref}
      width={displayWidth}
      height={displayWidth * (H / W)}
      scaleX={scale}
      scaleY={scale}
      onMouseDown={deselect}
      onTouchStart={deselect}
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
        e.cancelBubble = true;
        onSelect?.(el.id);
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
