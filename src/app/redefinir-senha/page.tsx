"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { Button, Input, Label } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabaseBrowser();
    if (!sb) return router.push("/login");
    setBusy(true);
    setError("");
    const { error } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace("/app");
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <LogoMark size={56} />
        <h1 className="text-2xl font-extrabold">Nova senha</h1>
        <div>
          <Label>Digite a nova senha</Label>
          <Input type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-[13px] text-red-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 size={18} className="animate-spin" />} Salvar e entrar
        </Button>
      </form>
    </div>
  );
}
