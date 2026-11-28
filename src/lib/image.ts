/** Lê um arquivo de imagem e reduz para no máximo `max` px (lado maior). */
export async function fileToDataURL(file: File, max = 2160, type: "image/jpeg" | "image/png" = "image/jpeg"): Promise<{ src: string; w: number; h: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Não foi possível ler a imagem"));
      i.src = url;
    });
    const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * r);
    const h = Math.round(img.naturalHeight * r);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    return { src: canvas.toDataURL(type, 0.9), w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function dataURLtoBlob(dataURL: string): Blob {
  const [head, body] = dataURL.split(",");
  const mime = head.match(/:(.*?);/)?.[1] ?? "image/png";
  const bin = atob(body);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
