"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { useUser } from "@/lib/auth-client";

/** No modo demonstração o login fica no navegador; com Supabase o proxy já protege a rota. */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { email, loading, demo } = useUser();

  useEffect(() => {
    if (!loading && !email) router.replace(`/login?next=${encodeURIComponent(pathname || "/app")}`);
  }, [loading, email, router, pathname]);

  if (loading || !email) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <LogoMark size={56} className="animate-pulse" />
      </div>
    );
  }
  return (
    <>
      {demo && (
        <div className="fixed bottom-0 left-0 z-[60] hidden rounded-tr-xl bg-amber-400 px-3 py-1 text-[11px] font-bold text-amber-950 lg:block">
          modo demonstração · configure o Supabase para ativar o login real
        </div>
      )}
      {children}
    </>
  );
}
