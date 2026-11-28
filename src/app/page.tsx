import { ArrowRight, CalendarHeart, Download, ImagePlus, LayoutTemplate, Move, Palette, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SKINS } from "@/lib/skins";
import { STORE_LIST } from "@/lib/stores";
import { CHECKOUT_URL } from "@/lib/supabase/config";

function PhoneMock({
  tone,
  ribbon,
  title,
  price,
  old,
  badge,
  emoji,
  rotate,
  className = "",
}: {
  tone: [string, string, string];
  ribbon: string;
  title: string;
  price: string;
  old: string;
  badge: string;
  emoji: string;
  rotate: number;
  className?: string;
}) {
  return (
    <div
      className={`animate-float relative w-[200px] shrink-0 rounded-[34px] bg-zinc-900 p-2 shadow-2xl shadow-black/40 sm:w-[230px] ${className}`}
      style={{ ["--r" as string]: `${rotate}deg`, transform: `rotate(${rotate}deg)` }}
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-[27px]" style={{ background: `linear-gradient(160deg, ${tone[0]}, ${tone[1]})` }}>
        <div className="absolute inset-x-3 top-3 flex gap-1">
          {[1, 0.5, 0.25].map((o, i) => (
            <span key={i} className="h-[3px] flex-1 rounded-full bg-white" style={{ opacity: o }} />
          ))}
        </div>
        <div className="absolute left-3 top-6 flex items-center gap-1.5">
          <span className="story-ring rounded-full p-[2px]">
            <span className="block h-5 w-5 rounded-full border-2 border-white bg-zinc-200" />
          </span>
          <span className="text-[10px] font-bold text-white">sualoja</span>
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-[96px] drop-shadow-2xl">{emoji}</div>
        <div className="absolute inset-x-0 top-[17%] -rotate-3 py-1.5 text-center font-[Anton] text-[15px] tracking-wide" style={{ background: tone[2], color: "#111" }}>
          {ribbon} • {ribbon}
        </div>
        <div className="absolute right-2 top-[30%] flex h-16 w-16 rotate-12 items-center justify-center rounded-full text-center font-[Anton] text-[11px] leading-tight text-zinc-900 shadow-lg whitespace-pre-line" style={{ background: tone[2] }}>
          {badge}
        </div>
        <div className="absolute inset-x-0 bottom-[12%] px-3 text-center">
          <div className="font-[Anton] text-[24px] uppercase leading-none text-white drop-shadow">{title}</div>
          <div className="mx-auto mt-2 inline-block rounded-2xl bg-white px-4 py-1.5 shadow-lg">
            <div className="text-[9px] font-bold text-zinc-500 line-through">{old}</div>
            <div className="font-[Anton] text-[26px] leading-none" style={{ color: tone[1] }}>
              {price}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: LayoutTemplate, title: "Modelos prontos", text: "16 layouts pensados para venda. Escolheu, a foto entra e o texto já vem preenchido." },
  { icon: Move, title: "Tudo editável", text: "Arraste, aumente, gire e reescreva títulos, preços, selos, faixas e botões." },
  { icon: CalendarHeart, title: "Skins de datas", text: "Black Friday, Natal, Dia das Mães, Namorados, Pais, Consumidor, Páscoa e Crianças." },
  { icon: Palette, title: "Cores da sua marca", text: "Troque a gama de cores ou use a paleta tirada automaticamente da sua logo." },
  { icon: Sparkles, title: "Marca d’água", text: "Sua logo esmaecida protege a foto: no centro, no canto ou em mosaico." },
  { icon: Wand2, title: "Legenda com IA", text: "Gera a legenda do post com hashtags usando os dados do produto. Grátis." },
];

export default function Home() {
  const buy = CHECKOUT_URL || "/login";
  return (
    <div className="overflow-x-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo size={36} />
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-white">
            Entrar
          </Link>
          <a href={buy} className="bg-brand hidden rounded-xl px-4 py-2 text-sm font-bold text-white shadow-lg shadow-pink-500/25 sm:block">
            Quero o EasyPost
          </a>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 lg:grid-cols-2 lg:pt-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-3 py-1 text-[12px] font-bold text-pink-600">
            <Sparkles size={14} /> Chega de perder tempo editando story
          </span>
          <h1 className="mt-5 text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Foto do produto entra. <span className="text-brand">Story de oferta sai.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-zinc-600">
            O EasyPost coloca título, faixa de preço, selo de oferta exclusiva e botão de chamada na sua foto em segundos — no formato Story e Post, com legenda e hashtags geradas por IA.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={buy} className="bg-brand inline-flex h-14 items-center justify-center gap-2 rounded-2xl px-7 text-base font-extrabold text-white shadow-xl shadow-pink-500/30">
              Quero criar meus stories <ArrowRight size={18} />
            </a>
            <Link href="/login" className="inline-flex h-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white px-7 text-base font-bold text-zinc-800">
              Já sou cliente
            </Link>
          </div>
          <p className="mt-4 text-[13px] text-zinc-500">Funciona no celular e no computador · acesso imediato após a compra</p>
        </div>
        <div className="relative flex justify-center gap-4 py-6 lg:justify-end">
          <div className="bg-brand absolute inset-10 -z-10 rounded-full opacity-30 blur-3xl" />
          <PhoneMock tone={["#1a1a1a", "#000000", "#FFD400"]} ribbon="BLACK FRIDAY" title="iPhone 15 Pro" price="R$ 5.999" old="DE R$ 6.799" badge={"OFERTA\nEXCLUSIVA"} emoji="📱" rotate={-6} />
          <PhoneMock
            tone={["#E11D74", "#831843", "#FBCFE8"]}
            ribbon="DIA DAS MÃES"
            title="Sauvage 100ml"
            price="R$ 899"
            old="DE R$ 1.090"
            badge={"100%\nORIGINAL"}
            emoji="🌸"
            rotate={5}
            className="mt-14 hidden sm:block"
          />
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Pronto em 3 toques</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: ImagePlus, t: "1. Carregue a foto", d: "Tire a foto do produto ou escolha da galeria." },
              { icon: LayoutTemplate, t: "2. Escolha o modelo", d: "Preço, parcelas e selos já entram com os dados do produto." },
              { icon: Download, t: "3. Salve e poste", d: "Baixe em Story e Post, copie a legenda da IA e publique." },
            ].map((s) => (
              <div key={s.t} className="rounded-3xl border border-zinc-200 p-6">
                <span className="bg-brand flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                  <s.icon size={22} />
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{s.t}</h3>
                <p className="mt-1 text-zinc-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Feito para o seu tipo de loja</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-zinc-600">Você escolhe o nicho e o painel muda: campos do produto, modelos, frases prontas e hashtags.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {STORE_LIST.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 font-bold">
              <span className="text-2xl">{s.emoji}</span> {s.name}
            </span>
          ))}
        </div>
      </section>

      <section className="bg-zinc-950 py-16 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
            Uma skin para cada <span className="text-brand">data que vende</span>
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SKINS.filter((s) => s.id !== "padrao").map((s) => (
              <div key={s.id} className="rounded-3xl p-5" style={{ background: `linear-gradient(140deg, ${s.palettes[0].colors.primary}, ${s.palettes[0].colors.secondary})` }}>
                <div className="text-3xl">{s.emoji}</div>
                <div className="mt-3 text-lg font-extrabold leading-tight" style={{ color: s.id === "black-friday" ? s.palettes[0].colors.primary : "#fff" }}>
                  {s.name}
                </div>
                <div className="mt-2 flex">
                  {s.palettes.map((p) => (
                    <span key={p.name} className="-ml-1 h-4 w-4 rounded-full border-2 border-white/70 first:ml-0" style={{ background: p.colors.primary }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl border border-zinc-200 bg-white p-6">
              <f.icon className="text-pink-600" size={26} />
              <h3 className="mt-3 text-lg font-extrabold">{f.title}</h3>
              <p className="mt-1 text-zinc-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20">
        <div className="bg-brand mx-auto max-w-4xl rounded-[32px] p-10 text-center text-white shadow-2xl shadow-pink-500/30">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Seus stories de oferta no automático</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Pare de abrir 3 aplicativos para postar uma oferta. Com o EasyPost é foto, modelo e pronto.</p>
          <a href={buy} className="mt-7 inline-flex h-14 items-center gap-2 rounded-2xl bg-white px-8 text-base font-extrabold text-zinc-900">
            Garantir meu acesso <ArrowRight size={18} />
          </a>
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-8 text-center text-[13px] text-zinc-500">
        <Logo size={24} className="justify-center" />
        <p className="mt-2">© {new Date().getFullYear()} EasyPost · Todos os direitos reservados</p>
      </footer>
    </div>
  );
}
