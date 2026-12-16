"use client";

import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { useArtAccess } from "@/lib/art/useArtAccess";
import { useUser } from "@/lib/auth-client";

/** O Gerador de Artes só abre para a conta autorizada; os outros vão para o editor. */
export function GeradorGate({ children }: { children: ReactNode }) {
  const { email } = useUser();
  const { loading, allowed } = useArtAccess(email);

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <LogoMark size={56} className="animate-pulse" />
      </div>
    );
  }
  if (!allowed) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700">
          <Lock size={26} />
        </span>
        <h1 className="text-xl font-extrabold text-zinc-900">Gerador de Artes exclusivo</h1>
        <p className="max-w-sm text-sm text-zinc-600">
          Este recurso está liberado só para a conta autorizada. No seu acesso você tem o editor completo, com os modelos prontos e os presets do seu nicho.
        </p>
        <Link
          href="/app"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-bold text-white hover:bg-zinc-800"
        >
          Ir para o editor <ArrowRight size={16} />
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
