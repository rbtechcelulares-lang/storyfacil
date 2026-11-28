"use client";

import dynamic from "next/dynamic";
import { LogoMark } from "@/components/brand/Logo";

const Editor = dynamic(() => import("@/components/editor/Editor"), {
  ssr: false,
  loading: () => (
    <div className="flex h-dvh items-center justify-center">
      <LogoMark size={56} className="animate-pulse" />
    </div>
  ),
});

export default function AppPage() {
  return <Editor />;
}
