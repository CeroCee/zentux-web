"use client";

import { useEffect, useState } from "react";

export type Account = { id: string; name: string; avatar: string | null };

/** undefined: todavía no se sabe. Solo consulta al servidor si el navegador tiene una sesión. */
export function useAccount() {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!document.cookie.split("; ").includes("zx_hay=1")) return null;
      const response = await fetch("/api/yo");
      return response.ok ? ((await response.json()) as { user: Account | null }).user : null;
    };
    load()
      .catch(() => null)
      .then((user) => {
        if (!cancelled) setAccount(user);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = async () => {
    const response = await fetch("/api/yo", { method: "DELETE" });
    if (response.ok) setAccount(null);
  };

  return { account, signOut };
}

export type Subscription = { active: boolean; plan: string | null; frasesDia: number };

/** El plan del usuario (Zentux Plus). undefined: cargando; null: sin sesión. */
export function useSubscription(account: Account | null | undefined) {
  const [sub, setSub] = useState<Subscription | null | undefined>(undefined);

  useEffect(() => {
    if (account === undefined) return;
    if (!account) {
      setSub(null);
      return;
    }
    let cancelled = false;
    const vacio: Subscription = { active: false, plan: null, frasesDia: 0 };
    fetch("/api/account/subscription", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Subscription>) : vacio))
      .then((d) => {
        if (!cancelled) setSub(d ?? vacio);
      })
      .catch(() => {
        if (!cancelled) setSub(vacio);
      });
    return () => {
      cancelled = true;
    };
  }, [account]);

  return sub;
}
