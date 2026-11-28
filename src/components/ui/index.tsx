"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "dark" | "soft" | "ghost" | "danger"; size?: "sm" | "md" | "lg" }) {
  return (
    <button
      {...rest}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-11 px-4 text-sm",
        size === "lg" && "h-13 px-6 text-base",
        variant === "primary" && "bg-brand text-white shadow-lg shadow-pink-500/25 hover:brightness-105",
        variant === "dark" && "bg-zinc-900 text-white hover:bg-zinc-800",
        variant === "soft" && "bg-zinc-100 text-zinc-800 hover:bg-zinc-200",
        variant === "ghost" && "text-zinc-700 hover:bg-zinc-100",
        variant === "danger" && "bg-red-50 text-red-600 hover:bg-red-100",
        className,
      )}
    />
  );
}

export function IconButton({ className, label, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      {...rest}
      className={clsx(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-zinc-100 active:scale-95 disabled:opacity-35 disabled:pointer-events-none",
        className,
      )}
    />
  );
}

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-[13px] font-semibold text-zinc-700">{children}</span>
      {hint && <span className="text-[11px] text-zinc-400">{hint}</span>}
    </div>
  );
}

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return (
    <input
      {...rest}
      className={clsx(
        "h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-[15px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-pink-400 focus:ring-4 focus:ring-pink-100",
        className,
      )}
    />
  );
}

export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return (
    <textarea
      {...rest}
      className={clsx(
        "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-[15px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-pink-400 focus:ring-4 focus:ring-pink-100",
        className,
      )}
    />
  );
}

export function Chip({ active, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      {...rest}
      className={clsx(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition active:scale-95",
        active ? "border-transparent bg-zinc-900 text-white" : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300",
        className,
      )}
    />
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={clsx("inline-flex rounded-xl bg-zinc-100 p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            "h-8 rounded-lg px-3 text-[13px] font-semibold transition",
            value === o.value ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-zinc-700">{label}</span>
        <span className="text-[12px] tabular-nums text-zinc-400">{format ? format(value) : value.toFixed(2)}</span>
      </div>
      <input className="ep-range" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 py-1.5 text-left">
      <span>
        <span className="block text-[14px] font-semibold text-zinc-800">{label}</span>
        {hint && <span className="block text-[12px] text-zinc-500">{hint}</span>}
      </span>
      <span className={clsx("relative h-7 w-12 shrink-0 rounded-full transition", checked ? "bg-brand" : "bg-zinc-200")}>
        <span className={clsx("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-6" : "left-1")} />
      </span>
    </button>
  );
}

export function Section({ title, children, action }: { title?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="space-y-3">
      {(title || action) && (
        <div className="flex items-center justify-between">
          {title && <h3 className="text-[12px] font-bold uppercase tracking-wider text-zinc-400">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
