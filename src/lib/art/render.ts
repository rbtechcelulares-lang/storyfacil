"use client";

import { ART_FONTS } from "./shared";

const fontCache = new Map<string, Promise<string>>();

async function toDataUrl(url: string): Promise<string> {
  if (!fontCache.has(url)) {
    fontCache.set(
      url,
      fetch(url)
        .then((r) => r.blob())
        .then(
          (b) =>
            new Promise<string>((resolve) => {
              const fr = new FileReader();
              fr.onload = () => resolve(String(fr.result));
              fr.readAsDataURL(b);
            }),
        ),
    );
  }
  return fontCache.get(url)!;
}

/** Embute no SVG só as fontes que ele usa (uma imagem SVG não enxerga as fontes da página). */
async function fontStyle(svg: string): Promise<string> {
  const rules: string[] = [];
  for (const [family, weights] of Object.entries(ART_FONTS)) {
    if (!svg.includes(family)) continue;
    for (const [w, url] of Object.entries(weights)) {
      const data = await toDataUrl(url);
      rules.push(`@font-face{font-family:'${family}';font-weight:${w};font-style:normal;src:url(${data}) format('woff2');}`);
    }
  }
  return rules.length ? `<style>${rules.join("")}</style>` : "";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/**
 * Prepara o SVG para exibir/baixar: troca {{FOTO1}}…/{{LOGO}} pelas imagens
 * e embute as fontes.
 */
export async function finalizeSvg(svg: string, photos: (string | null)[], logo: string | null): Promise<string> {
  const transparent = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  let out = svg;
  // sem logo: tira a imagem da logo em vez de deixar um espaço quebrado
  if (!logo) out = out.replace(/<image\b[^>]*\{\{LOGO\}\}[^>]*?(?:\/>|>\s*<\/image>)/g, "");
  out = out.replace(/\{\{FOTO(\d)\}\}/g, (_, n: string) => esc(photos[Number(n) - 1] ?? transparent));
  out = out.replace(/\{\{LOGO\}\}/g, esc(logo ?? transparent));
  // remove qualquer coisa perigosa que tenha escapado
  out = out.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, "");
  const style = await fontStyle(out);
  if (style) out = out.replace(/<svg([^>]*)>/, `<svg$1>${style}`);
  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(out)) out = out.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return out;
}

export function svgToBlobUrl(svg: string) {
  return URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
}

/** Desenha o SVG final num canvas e devolve a imagem (PNG ou JPG). */
export async function rasterize(svg: string, w: number, h: number, mime: "image/png" | "image/jpeg" = "image/png"): Promise<string> {
  const url = svgToBlobUrl(svg);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Não foi possível desenhar a arte"));
      i.src = url;
    });
    // dá um instante para as fontes embutidas carregarem dentro do SVG
    await new Promise((r) => setTimeout(r, 120));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    if (mime === "image/jpeg") {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, w, h);
    }
    g.drawImage(img, 0, 0, w, h);
    return c.toDataURL(mime, 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Miniatura JPEG (para a IA enxergar a foto sem gastar muitos tokens). */
export async function thumbFromDataUrl(src: string, max = 640): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
  const r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * r);
  c.height = Math.round(img.height * r);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}

function dataUrlToBlob(dataUrl: string) {
  const [head, body] = dataUrl.split(",");
  const mime = head.match(/:(.*?);/)?.[1] ?? "image/png";
  const bin = atob(body);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

/** No celular abre "compartilhar/salvar"; no computador baixa o arquivo. */
export async function saveImage(dataUrl: string, name: string) {
  const blob = dataUrlToBlob(dataUrl);
  const file = new File([blob], name, { type: blob.type });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  if (mobile && nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
