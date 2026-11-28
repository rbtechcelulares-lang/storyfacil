import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EasyPost — stories de oferta",
    short_name: "EasyPost",
    description: "Stories e posts de oferta prontos em segundos.",
    start_url: "/app",
    display: "standalone",
    background_color: "#F6F4FB",
    theme_color: "#FF2D6F",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
