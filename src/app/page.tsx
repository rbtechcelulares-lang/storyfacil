import {
  ArrowDown,
  ArrowRight,
  CalendarHeart,
  Check,
  Clock,
  Hand,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { DemoLoader } from "@/components/landing/DemoLoader";
import { StickyCta } from "@/components/landing/StickyCta";
import { SKINS } from "@/lib/skins";
import { STORE_LIST } from "@/lib/stores";
import { CHECKOUT_URL, PRICE, PRICE_FROM } from "@/lib/supabase/config";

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
  { icon: LayoutTemplate, title: "25 modelos por nicho", text: "Stories e posts pré-organizados. Escolheu, a foto entra e os textos já vêm preenchidos." },
  { icon: Wand2, title: "Gerar com IA", text: "Escreva a oferta do seu jeito: a IA entende, escolhe o modelo e organiza os stickers." },
  { icon: Hand, title: "Edita com os dedos", text: "Arraste, aumente e gire os stickers com dois dedos, igual no Instagram." },
  { icon: LayoutGrid, title: "Colagem de fotos", text: "Junte 2, 3, 4 ou 6 fotos do produto numa arte só." },
  { icon: CalendarHeart, title: "Skins de datas", text: "Black Friday, Natal, Dia das Mães, Namorados, Pais, Consumidor, Páscoa e Crianças." },
  { icon: Palette, title: "Cores da sua marca", text: "Troque a gama de cores ou use a paleta tirada da sua logo, com marca d’água." },
  { icon: Sparkles, title: "Stickers que vendem", text: "Preço, parcelas, selo de oferta, notificação de iPhone, conversa, contagem e estoque." },
  { icon: Smartphone, title: "Story e post", text: "Salva em 1080px no formato Story 9:16, Post 4:5 ou 1:1, direto na galeria." },
];

const FAQ = [
  ["É mensalidade?", `Não. Você paga ${PRICE} uma única vez e o acesso é vitalício, com todas as atualizações.`],
  ["Como recebo o acesso?", "Logo após a compra aprovada na Kiwify você recebe o link. É só entrar com o mesmo e-mail da compra e criar sua senha."],
  ["Funciona no celular?", "Sim! O EasyPost foi feito para o celular: abre no navegador, sem instalar nada. Também funciona no computador."],
  ["Preciso saber design?", "Não. Você escolhe a loja, coloca a foto e escolhe um modelo. Os textos, cores e posições já vêm prontos."],
  ["Serve para o meu tipo de loja?", "Tem painel próprio para loja de iPhones, Xiaomi, celulares, assistência técnica, roupas, óticas e perfumarias."],
  ["A legenda com IA tem custo extra?", "Não. A legenda com hashtags e o “Gerar com IA” já estão incluídos."],
  ["E se eu não gostar?", "Você tem 7 dias de garantia. Se não gostar, pede o reembolso pela própria Kiwify."],
];

export default function Home() {
  const buy = CHECKOUT_URL || "/login";
  return (
    <div className="overflow-x-hidden pb-24 lg:pb-0">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo size={34} />
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-bold text-zinc-700 hover:bg-white">
            Entrar
          </Link>
          <a href={buy} className="bg-brand hidden rounded-xl px-4 py-2 text-sm font-bold text-white shadow-lg shadow-pink-500/25 sm:block">
            Quero o EasyPost
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-14 pt-2 lg:grid-cols-2 lg:pt-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-3 py-1 text-[12px] font-bold text-pink-600">
            <Zap size={14} /> Para lojistas que vendem pelo Instagram
          </span>
          <h1 className="mt-5 text-[38px] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Story de oferta pronto em <span className="text-brand">30 segundos.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[17px] text-zinc-600 sm:text-lg">
            Coloque a foto do produto e o EasyPost monta o story com título, preço, parcelas e selo de oferta. Sem abrir 3 aplicativos, sem saber design.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#teste" className="bg-brand inline-flex h-14 items-center justify-center gap-2 rounded-2xl px-7 text-base font-extrabold text-white shadow-xl shadow-pink-500/30">
              Testar grátis agora <ArrowDown size={18} />
            </a>
            <a href={buy} className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white px-7 text-base font-bold text-zinc-800">
              Quero o app completo <ArrowRight size={18} />
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-zinc-600">
            {["Funciona no celular", `${PRICE} vitalício`, "Sem mensalidade", "Teste grátis aqui"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check size={15} className="text-emerald-500" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex justify-center gap-4 py-4 lg:justify-end">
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

      {/* TESTE GRÁTIS */}
      <section id="teste" className="scroll-mt-4 border-y border-zinc-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-5">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-bold text-emerald-700">
              <Sparkles size={14} /> Teste grátis · sem cadastro
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Monte agora um story da sua loja</h2>
            <p className="mx-auto mt-2 max-w-xl text-zinc-600">Escolha seu nicho, coloque sua foto e veja como fica. É assim, rápido, dentro do app.</p>
          </div>
          <DemoLoader />
        </div>
      </section>

      {/* ANTES x DEPOIS */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Pare de perder tempo editando story</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6">
            <div className="text-[13px] font-bold uppercase tracking-wider text-zinc-400">Sem o EasyPost</div>
            <ul className="mt-4 space-y-3 text-zinc-600">
              {["Abre 2 ou 3 aplicativos para uma arte", "15 a 20 minutos por story", "Preço e parcelas digitados na mão", "Cada story com uma cara diferente"].map((t) => (
                <li key={t} className="flex gap-2">
                  <X size={18} className="mt-0.5 shrink-0 text-red-400" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-zinc-950 p-6 text-white">
            <div className="text-brand text-[13px] font-bold uppercase tracking-wider">Com o EasyPost</div>
            <ul className="mt-4 space-y-3 text-zinc-200">
              {["Foto → modelo → pronto", "Menos de 1 minuto por story", "Preço, parcelas e desconto calculados sozinhos", "Identidade da sua marca em tudo"].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check size={18} className="mt-0.5 shrink-0 text-emerald-400" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* RECURSOS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Tudo o que você precisa para vender no story</h2>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-3xl border border-zinc-200 p-5">
                <span className="bg-brand flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                  <f.icon size={21} />
                </span>
                <h3 className="mt-3 text-[16px] font-extrabold">{f.title}</h3>
                <p className="mt-1 text-[14px] text-zinc-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NICHOS */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Um painel feito para o seu nicho</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-zinc-600">Campos do produto, modelos, selos, frases e hashtags mudam conforme o tipo da sua loja.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {STORE_LIST.map((s) => (
            <a key={s.id} href="#teste" className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 font-bold">
              <span className="text-2xl">{s.emoji}</span> {s.name}
            </a>
          ))}
        </div>
      </section>

      {/* DATAS */}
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
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFERTA */}
      <section id="oferta" className="scroll-mt-4 px-5 py-16">
        <div className="mx-auto max-w-md rounded-[32px] border border-zinc-200 bg-white p-7 text-center shadow-2xl shadow-pink-500/10">
          <span className="bg-brand inline-flex rounded-full px-3 py-1 text-[12px] font-extrabold text-white">Acesso vitalício</span>
          <h2 className="mt-4 text-2xl font-extrabold">EasyPost</h2>
          {PRICE ? (
            <div className="mt-3">
              {PRICE_FROM && <div className="text-[15px] font-semibold text-zinc-400 line-through">de {PRICE_FROM}</div>}
              <div className="text-5xl font-extrabold tracking-tight">{PRICE}</div>
              <div className="mt-1 text-[14px] font-semibold text-zinc-500">pagamento único · acesso vitalício</div>
            </div>
          ) : (
            <p className="mt-2 text-zinc-600">Acesso imediato após a compra</p>
          )}
          <ul className="mx-auto mt-6 max-w-xs space-y-2.5 text-left text-[14.5px] text-zinc-700">
            {[
              "25 modelos de story e post por nicho",
              "Gerar com IA + legenda com hashtags",
              "Skins das 8 principais datas do varejo",
              "Colagem com 2, 3, 4 ou 6 fotos",
              "Marca d’água e cores da sua logo",
              "Funciona no celular e no computador",
              "Acesso vitalício, sem mensalidade",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={18} className="mt-0.5 shrink-0 text-emerald-500" /> {t}
              </li>
            ))}
          </ul>
          <a href={buy} className="bg-brand mt-7 flex h-14 items-center justify-center gap-2 rounded-2xl text-base font-extrabold text-white shadow-xl shadow-pink-500/30">
            Quero por {PRICE} <ArrowRight size={18} />
          </a>
          <div className="mt-4 flex items-center justify-center gap-4 text-[12.5px] font-semibold text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={15} className="text-emerald-500" /> 7 dias de garantia
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={15} /> Acesso imediato
            </span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">Perguntas frequentes</h2>
        <div className="mt-8 space-y-2.5">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-zinc-200 bg-white p-4 open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-bold">
                {q}
                <span className="text-xl text-pink-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-[14.5px] text-zinc-600">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20">
        <div className="bg-brand mx-auto max-w-4xl rounded-[32px] p-9 text-center text-white shadow-2xl shadow-pink-500/30">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Seus stories de oferta no automático</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Foto, modelo e pronto. Por {PRICE} uma única vez, acesso para sempre.</p>
          <a href={buy} className="mt-7 inline-flex h-14 items-center gap-2 rounded-2xl bg-white px-8 text-base font-extrabold text-zinc-900">
            Garantir meu acesso <ArrowRight size={18} />
          </a>
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-8 text-center text-[13px] text-zinc-500">
        <Logo size={24} className="justify-center" />
        <p className="mt-2">© {new Date().getFullYear()} EasyPost · Todos os direitos reservados</p>
      </footer>

      <StickyCta href={buy} price={PRICE || undefined} />
    </div>
  );
}
