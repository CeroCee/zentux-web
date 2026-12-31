"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cloudPlans, GB, money, type CloudStatus, type Interval } from "@/lib/cloud";
import { cloudText } from "@/lib/cloud-text";
import { localPath } from "@/lib/idiomas";
import { useLang, useTexts } from "./idioma";
import { SiteShell } from "./SiteShell";
import { useAccount } from "./useAccount";

export function PlanTabs({ cloud }: { cloud: boolean }) {
  const lang = useLang();
  return (
    <nav className="cloud-tabs">
      <Link href={localPath(lang, "/plus")} aria-current={!cloud ? "page" : undefined}>Zentux Plus</Link>
      <Link href={localPath(lang, "/cloud")} aria-current={cloud ? "page" : undefined}>Zentux Cloud</Link>
    </nav>
  );
}

function Storage({ data }: { data: CloudStatus }) {
  const lang = useLang();
  const t = cloudText[lang];
  const plan = cloudPlans.find(p => p.id === data.plan);
  const ratio = data.used / data.limit;
  const used = data.used < GB ? Math.ceil(data.used / 1024 ** 2) + " MB" :
    (data.used / GB).toLocaleString(lang, { maximumFractionDigits: 2 }) + " GB";
  const warning = ratio >= 1 ? t.full : ratio >= .95 ? t.near : ratio >= .8 ? t.warning : "";
  return (
    <section className="cloud-meter">
      <div><strong>{t.storage}</strong><span>{used} / {data.limit / GB} GB</span></div>
      <progress aria-label={t.storage} value={Math.min(1, ratio)} max={1} />
      <div>
        <span>Zentux Cloud · {plan?.name ?? t.freePlan}</span>
        {plan && data.interval && <span>{money(plan[data.interval])}{data.interval === "month" ? t.unit : t.annual}</span>}
      </div>
      {plan && data.ends && <small>{data.canceling ? t.end : t.next} · {new Date(data.ends * 1000).toLocaleDateString(lang)}</small>}
      {warning && <p role="status">{warning}</p>}
    </section>
  );
}

export function CloudAccount() {
  return <CloudPanel signedIn compact />;
}

export function CloudPage() {
  const { account } = useAccount();
  const t = cloudText[useLang()];
  return (
    <SiteShell>
      <div className="z-service">
        <div>
          <PlanTabs cloud />
          <h1 className="z-title">Zentux Cloud</h1>
          <p className="z-lead">{t.lead}</p>
        </div>
        <Image src="/zentux-cloud.webp" alt="" width={720} height={480} preload />
      </div>
      <CloudPanel signedIn={account === undefined ? undefined : Boolean(account)} />
    </SiteShell>
  );
}

function CloudPanel({ signedIn, compact = false }: { signedIn?: boolean; compact?: boolean }) {
  const lang = useLang();
  const t = cloudText[lang];
  const { plus } = useTexts();
  const [data, setData] = useState<CloudStatus>();
  const [interval, setIntervalChoice] = useState<Interval>("month");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    const controller = new AbortController();
    const restore = () => setBusy("");
    window.addEventListener("pageshow", restore);
    const success = new URLSearchParams(window.location.search).get("cloud") === "ok";
    let timer: number;
    async function load(count: number) {
      try {
        const res = await fetch("/api/account/cloud", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error();
        const status: CloudStatus = await res.json();
        if (controller.signal.aborted) return;
        setData(status);
        setReturning(success);
        if (status.plan && status.interval) setIntervalChoice(status.interval);
        if (success && !status.plan && count < 5) timer = window.setTimeout(() => load(count + 1), 2500);
        else if (success && !status.plan) setError(true);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load(0);
    return () => {
      window.removeEventListener("pageshow", restore);
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [signedIn, attempt]);

  async function openStripe(action: string) {
    if (busy) return;
    setBusy(action);
    setError(false);
    try {
      const res = await fetch("/api/account/cloud", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, plan: action, interval, lang }),
      });
      if (!res.ok) throw new Error();
      const url = new URL((await res.json()).url);
      const host = action === "manage" ? "billing.stripe.com" : "checkout.stripe.com";
      if (url.protocol !== "https:" || url.hostname !== host) throw new Error();
      window.location.assign(url.href);
    } catch {
      setError(true);
      setBusy("");
    }
  }

  const manage = <button type="button" className="z-button" disabled={!!busy} onClick={() => openStripe("manage")}>
    {busy ? plus.opening : t.manage}
  </button>;

  return (
    <div className="cloud-panel">
      {signedIn && data && <Storage data={data} />}
      {signedIn && !data && !error && <p aria-busy="true">{t.storage} …</p>}
      {error && <p role="alert">{t.error} <button className="z-link" onClick={() => { setError(false); retry(attempt + 1); }}>{t.retry}</button></p>}
      {returning && !error && <p role="status">{data?.plan ? t.paid : t.pending}</p>}
      {compact ? (
        data?.managed ? manage : <Link className="z-link" href={localPath(lang, "/cloud")}>{t.upgrade}</Link>
      ) : (
        <>
          {!data?.managed && <p className="cloud-free">{t.free}</p>}
          {data?.managed && manage}
          <div className="cloud-cycle">
            <button aria-pressed={interval === "month"} onClick={() => setIntervalChoice("month")}>{t.month}</button>
            <button aria-pressed={interval === "year"} onClick={() => setIntervalChoice("year")}>{t.year} <small>{t.save}</small></button>
          </div>
          <section className="z-plans">
            {cloudPlans.map(p => (
              <div key={p.id} className={"z-plan" + (p.id === "pro" ? " z-plan-popular" : "")}>
                {p.id === "pro" && <span className="z-plan-badge">{t.recommended}</span>}
                <h3>{p.name}</h3>
                <strong className="cloud-size">{p.gb} GB</strong>
                <p className="z-plan-frases">≈ {(p.gb * 200).toLocaleString(lang)} {t.songs}</p>
                <p className="z-plan-price">{money(p[interval])}<span>{interval === "month" ? t.unit : t.annual}</span></p>
                {signedIn === false ? <Link className="z-button" href={localPath(lang, "/entrar")}>{plus.signIn}</Link>
                  : data?.managed ? (data.plan === p.id && data.interval === interval ? <span className="z-plan-current">{plus.current}</span> : null)
                  : <button className="z-button" disabled={!data || !!busy || (returning && !data.plan)} onClick={() => openStripe(p.id)}>
                    {busy === p.id ? plus.opening : plus.choose}
                  </button>}
              </div>
            ))}
          </section>
          <p className="z-ask-note">{t.estimate}</p>
          <p className="z-ask-note">{t.note}</p>
        </>
      )}
    </div>
  );
}
