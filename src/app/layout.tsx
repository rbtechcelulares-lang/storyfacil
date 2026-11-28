import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/anton/400.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/archivo-black/400.css";
import "@fontsource/oswald/600.css";
import "@fontsource/oswald/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EasyPost — stories e posts de oferta em segundos",
    template: "%s · EasyPost",
  },
  description:
    "Carregue a foto do produto e o EasyPost monta o story ou post com título, preço, selo de oferta e legenda com IA. Modelos para lojas de iPhone, celulares, assistência técnica, roupas, óculos e perfumes.",
  applicationName: "EasyPost",
  appleWebApp: { capable: true, title: "EasyPost", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FF2D6F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
