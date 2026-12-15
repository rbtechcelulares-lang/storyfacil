import type { Metadata } from "next";
import { AuthGate } from "@/app/app/AuthGate";

export const metadata: Metadata = { title: "Gerador de Artes" };

export default function GeradorLayout({ children }: { children: React.ReactNode }) {
  return <AuthGate>{children}</AuthGate>;
}
