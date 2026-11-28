"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SUPABASE_ENABLED } from "./supabase/config";
import { supabaseBrowser } from "./supabase/client";

const DEMO_KEY = "easypost-demo-user";

export function getDemoUser(): string | null {
  try {
    return localStorage.getItem(DEMO_KEY);
  } catch {
    return null;
  }
}

export function setDemoUser(email: string | null) {
  try {
    if (email) localStorage.setItem(DEMO_KEY, email);
    else localStorage.removeItem(DEMO_KEY);
    window.dispatchEvent(new Event("easypost-auth"));
  } catch {}
}

function subscribeStorage(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("easypost-auth", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("easypost-auth", cb);
  };
}

/** Usuário logado (Supabase) ou e-mail local no modo demonstração. */
export function useUser() {
  // no servidor (e durante a hidratação) o valor é null = "carregando"
  const demoEmail = useSyncExternalStore(subscribeStorage, () => getDemoUser() ?? "", () => null);
  const [sb, setSb] = useState<{ email: string | null; loading: boolean }>({ email: null, loading: true });

  useEffect(() => {
    if (!SUPABASE_ENABLED) return;
    let alive = true;
    const client = supabaseBrowser()!;
    client.auth.getUser().then(({ data }) => {
      if (alive) setSb({ email: data.user?.email ?? null, loading: false });
    });
    const { data: sub } = client.auth.onAuthStateChange((_e, session) => {
      if (alive) setSb({ email: session?.user?.email ?? null, loading: false });
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!SUPABASE_ENABLED) return { email: demoEmail || null, loading: demoEmail === null, demo: true };
  return { ...sb, demo: false };
}

export async function signOut() {
  if (!SUPABASE_ENABLED) {
    setDemoUser(null);
    return;
  }
  await supabaseBrowser()!.auth.signOut();
}
