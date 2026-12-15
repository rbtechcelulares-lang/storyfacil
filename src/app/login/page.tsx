"use client";

import clsx from "clsx";
import { Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { Button, Input, Label } from "@/components/ui";
import { setDemoUser } from "@/lib/auth-client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CHECKOUT_URL, SUPABASE_ENABLED, SUPPORT_WHATSAPP } from "@/lib/supabase/config";

type Mode = "entrar" | "primeiro" | "esqueci";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("entrar");
  const nextParam = params.get("next") ?? "";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "ok"; text: string; checkout?: string } | null>(() => {
    const e = params.get("erro");
    if (e === "acesso") return { type: "error", text: "Seu e-mail não tem uma compra ativa. Use o mesmo e-mail da compra na Kiwify.", checkout: CHECKOUT_URL };
    if (e === "link") return { type: "error", text: "Link expirado ou inválido. Peça um novo." };
    return null;
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const mail = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return setMsg({ type: "error", text: "Digite um e-mail válido." });

    if (!SUPABASE_ENABLED) {
      setDemoUser(mail);
      router.push(next);
      return;
    }

    const sb = supabaseBrowser()!;
    setBusy(true);
    try {
      if (mode === "esqueci") {
        const { error } = await sb.auth.resetPasswordForEmail(mail, { redirectTo: `${location.origin}/auth/callback?next=/redefinir-senha` });
        if (error) throw error;
        setMsg({ type: "ok", text: "Enviamos um link para redefinir sua senha. Confira seu e-mail (e o spam)." });
        return;
      }
      if (mode === "primeiro") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: mail, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMsg({ type: "error", text: data.error, checkout: data.checkout });
          if (res.status === 409) setMode("entrar");
          return;
        }
      }
      const { error } = await sb.auth.signInWithPassword({ email: mail, password });
      if (error) {
        setMsg({
          type: "error",
          text: /invalid/i.test(error.message) ? "E-mail ou senha incorretos. Primeira vez aqui? Use “Primeiro acesso”." : error.message,
        });
        return;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setMsg({ type: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-zinc-950 lg:block">
        <div className="bg-brand absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-60 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-violet-600 opacity-40 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo size={40} light />
          <div>
            <p className="text-4xl font-extrabold leading-tight">
              Foto do produto entra.
              <br />
              <span className="text-brand">Story de oferta sai.</span>
            </p>
            <p className="mt-4 max-w-md text-zinc-400">Modelos prontos, preço em destaque, skins de datas comemorativas e legenda com IA.</p>
          </div>
          <p className="text-sm text-zinc-500">© {new Date().getFullYear()} EasyPost</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <LogoMark size={64} />
            <div className="mt-3 text-3xl font-extrabold">
              easy<span className="text-brand">post</span>
            </div>
          </div>
          <h1 className="text-2xl font-extrabold">
            {mode === "entrar" ? "Entrar" : mode === "primeiro" ? "Primeiro acesso" : "Recuperar senha"}
          </h1>
          <p className="mt-1 text-[14px] text-zinc-500">
            {!SUPABASE_ENABLED
              ? "Modo demonstração: entre só com seu e-mail."
              : mode === "primeiro"
                ? "Use o mesmo e-mail da sua compra na Kiwify e crie uma senha."
                : mode === "esqueci"
                  ? "Vamos te mandar um link para criar uma nova senha."
                  : "Acesse com o e-mail da sua compra."}
          </p>

          {SUPABASE_ENABLED && mode !== "esqueci" && (
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-zinc-100 p-1">
              {(["entrar", "primeiro"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setMsg(null);
                  }}
                  className={clsx("h-9 rounded-lg text-[13px] font-bold transition", mode === m ? "bg-white shadow-sm" : "text-zinc-500")}
                >
                  {m === "entrar" ? "Já tenho conta" : "Primeiro acesso"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <Label>E-mail</Label>
              <div className="relative">
                <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" className="pl-10" required />
              </div>
            </div>
            {SUPABASE_ENABLED && mode !== "esqueci" && (
              <div>
                <Label hint={mode === "entrar" ? <button type="button" className="font-semibold text-pink-600" onClick={() => { setMode("esqueci"); setMsg(null); }}>Esqueci minha senha</button> : "mínimo 6 caracteres"}>
                  {mode === "primeiro" ? "Crie uma senha" : "Senha"}
                </Label>
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <Input
                    type="password"
                    autoComplete={mode === "primeiro" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="pl-10"
                    minLength={6}
                    required
                  />
                </div>
              </div>
            )}

            {msg && (
              <div className={clsx("rounded-xl p-3 text-[13px]", msg.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700")}>
                {msg.text}
                {msg.checkout && (
                  <a href={msg.checkout} className="mt-2 block font-bold text-pink-600 underline">
                    Ainda não comprou? Garanta seu acesso →
                  </a>
                )}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <Loader2 size={18} className="animate-spin" />}
              {mode === "esqueci" ? "Enviar link" : mode === "primeiro" ? "Criar acesso e entrar" : "Entrar"}
            </Button>
            {mode === "esqueci" && (
              <button type="button" className="w-full text-[13px] font-semibold text-zinc-500" onClick={() => setMode("entrar")}>
                ← Voltar para o login
              </button>
            )}
          </form>

          <div className="mt-8 space-y-2 text-center text-[13px] text-zinc-500">
            {CHECKOUT_URL && (
              <p>
                Ainda não tem acesso?{" "}
                <a href={CHECKOUT_URL} className="font-bold text-pink-600">
                  Comprar agora
                </a>
              </p>
            )}
            {SUPPORT_WHATSAPP && (
              <p>
                Precisa de ajuda?{" "}
                <a href={`https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, "")}`} className="font-semibold text-zinc-700 underline">
                  Fale com o suporte
                </a>
              </p>
            )}
            <p>
              <Link href="/" className="underline">
                Voltar ao início
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
