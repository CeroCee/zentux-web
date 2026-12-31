"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { localPath } from "@/lib/idiomas";
import { useLang, useTexts } from "./idioma";
import { useAccount } from "./useAccount";
import { PlanTabs } from "./CloudPage";
import { SiteShell } from "./SiteShell";

const PLANS = [
  { id: "basico" as const, price: "$2.99", frases: 20 },
  { id: "plus" as const, price: "$4.99", frases: 50 },
  { id: "pro" as const, price: "$9.99", frases: 120 },
];

export function PlusPage() {
  const lang = useLang();
  const { plus: t } = useTexts();
  const { account } = useAccount();
  const [current, setCurrent] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!account) return;
    let cancelled = false;
    fetch("/api/account/subscription", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.active) setCurrent(String(d.plan || ""));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [account]);

  async function subscribe(plan: string) {
    if (busy) return;
    setBusy(plan);
    setError("");
    try {
      const response = await fetch("/api/account/plus/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await response.json();
      if (!response.ok || !data?.checkoutUrl) throw new Error(data?.error || t.error);
      const url = new URL(data.checkoutUrl);
      if (url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") throw new Error(t.error);
      window.location.assign(url.href);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.error);
      setBusy(null);
    }
  }

  return (
    <SiteShell>
      <div className="z-service">
        <div>
          <PlanTabs cloud={false} />
          <h1 className="z-title">{t.title}</h1>
          <p className="z-lead">{t.lead}</p>
        </div>
        <Image src="/zentux-plus.webp" alt="" width={720} height={480} preload />
      </div>

      <p className="z-beta-note">{t.beta}</p>

      <section className="z-freeplus">
        <div>
          <h2>{t.freeTitle}</h2>
          <p>{t.freeText}</p>
        </div>
        <div>
          <h2>{t.plusTitle}</h2>
          <p>{t.plusText}</p>
        </div>
      </section>

      <p className="z-frases-note">{t.frasesNote}</p>

      <section className="z-plans">
        {PLANS.map((p) => {
          const isCurrent = current === p.id;
          return (
            <div key={p.id} className={`z-plan${p.id === "plus" ? " z-plan-popular" : ""}`}>
              {p.id === "plus" && <span className="z-plan-badge">{t.popular}</span>}
              <h3>{t.names[p.id]}</h3>
              <p className="z-plan-price">
                {p.price}
                <span>{t.month}</span>
              </p>
              <p className="z-plan-frases">
                {p.frases} {t.day}
              </p>
              {account === null ? (
                <Link className="z-button" href={localPath(lang, "/entrar")}>
                  {t.signIn}
                </Link>
              ) : isCurrent ? (
                <span className="z-plan-current">{t.current}</span>
              ) : (
                <button className="z-button" type="button" disabled={busy !== null} onClick={() => subscribe(p.id)}>
                  {busy === p.id ? t.opening : t.choose}
                </button>
              )}
            </div>
          );
        })}
      </section>

      {error && (
        <p className="z-plan-error" role="alert">
          {error}
        </p>
      )}
      <p className="z-ask-note">{t.note}</p>
    </SiteShell>
  );
}
