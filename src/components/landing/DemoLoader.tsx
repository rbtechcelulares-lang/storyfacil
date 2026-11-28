"use client";

import dynamic from "next/dynamic";

const DemoEditor = dynamic(() => import("./DemoEditor"), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[9/16] w-full max-w-[340px] animate-pulse rounded-[34px] bg-zinc-200" />,
});

export function DemoLoader() {
  return <DemoEditor />;
}
