"use client";

import { useId } from "react";
import clsx from "clsx";

/**
 * Marca EasyPost: o anel segmentado dos stories (cada arco = um story publicado)
 * envolvendo um raio — "story pronto num toque". O fundo usa o degradê pôr do sol
 * da marca (laranja → pink → roxo).
 */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="EasyPost"
    >
      <defs>
        <linearGradient id={`g${id}`} x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF8A00" />
          <stop offset="0.5" stopColor="#FF2D6F" />
          <stop offset="1" stopColor="#8B3DFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#g${id})`} />
      {/* anel de stories em 3 segmentos */}
      <circle
        cx="32"
        cy="32"
        r="21"
        fill="none"
        stroke="#fff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeDasharray="34.5 9.48"
        transform="rotate(-78 32 32)"
      />
      {/* raio */}
      <path d="M35.2 17.5 23.6 34.2h7.6l-2.4 12.3 11.7-17.1h-7.7l2.4-11.9Z" fill="#fff" />
    </svg>
  );
}

export function Wordmark({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={clsx("font-extrabold tracking-tight leading-none", className)}>
      <span className={light ? "text-white" : "text-zinc-900"}>easy</span>
      <span className="bg-gradient-to-r from-[#FF8A00] via-[#FF2D6F] to-[#8B3DFF] bg-clip-text text-transparent">
        post
      </span>
    </span>
  );
}

export function Logo({
  size = 36,
  className,
  light = false,
}: {
  size?: number;
  className?: string;
  light?: boolean;
}) {
  return (
    <span className={clsx("inline-flex items-center gap-2", className)}>
      <LogoMark size={size} />
      <Wordmark light={light} className="text-[1.35em]" />
    </span>
  );
}
