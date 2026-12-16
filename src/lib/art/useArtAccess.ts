"use client";

import { useEffect, useState } from "react";

const cache = new Map<string, Promise<boolean>>();

function check(email: string) {
  let p = cache.get(email);
  if (!p) {
    p = fetch("/api/art/access", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { allowed: false }))
      .then((d: { allowed?: boolean }) => Boolean(d.allowed))
      .catch(() => {
        cache.delete(email);
        return false;
      });
    cache.set(email, p);
  }
  return p;
}

/** Se o usuário logado pode usar o Gerador de Artes (quem decide é o servidor). */
export function useArtAccess(email: string | null) {
  const [state, setState] = useState<{ email: string; allowed: boolean } | null>(null);

  useEffect(() => {
    if (!email) return;
    let alive = true;
    check(email).then((allowed) => {
      if (alive) setState({ email, allowed });
    });
    return () => {
      alive = false;
    };
  }, [email]);

  if (!email) return { loading: false, allowed: false };
  if (!state || state.email !== email) return { loading: true, allowed: false };
  return { loading: false, allowed: state.allowed };
}
