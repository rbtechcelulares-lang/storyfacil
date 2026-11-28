"use client";

import { useEffect, useState } from "react";

/** Botão de compra fixo no rodapé do celular (aparece depois do topo). */
export function StickyCta({ href, price }: { href: string; price?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <a href={href} className="bg-brand flex h-13 items-center justify-center rounded-2xl text-[16px] font-extrabold text-white shadow-lg shadow-pink-500/30">
        Quero o EasyPost{price ? ` · ${price} vitalício` : ""}
      </a>
    </div>
  );
}
