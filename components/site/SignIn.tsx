"use client";

import { CloudAccount } from "./CloudPage";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { localPath } from "@/lib/idiomas";
import { catalog } from "@/lib/catalog";
import { DownloadButton } from "./DownloadButton";
import { useLang, useTexts } from "./idioma";
import { useAccount, useSubscription } from "./useAccount";

const inviteUrl = "https://discord.gg/KEWZHDQq6X";
const appNames: Record<string, string> = { v7: "Zentux v7", optimizer: "Optimizer Pro" };
const noChanges = () => () => {};

export function SignIn() {
  const { account, signOut } = useAccount();
  const sub = useSubscription(account);
  const lang = useLang();
  const a = useTexts().account;
  const planNames = useTexts().plus.names;
  // La página se genera una sola vez para todos: la dirección se lee en el navegador.
  const search = useSyncExternalStore(noChanges, () => window.location.search, () => null);
  if (search === null || account === undefined) return <section className="z-sign-in" aria-busy="true" />;

  const params = new URLSearchParams(search);
  const status = params.get("estado") ?? "";
  const app = params.get("app") ?? "";
  const challenge = params.get("reto") ?? "";
  const appName = appNames[app];
  const start = (extra = "") =>
    `/api/entrar?${new URLSearchParams({ idioma: lang, ...(appName && challenge ? { app, reto: challenge } : {}) })}${extra}`;

  if (status === "app") {
    return (
      <Panel title={a.doneTitle}>
        <p>{a.doneText}</p>
      </Panel>
    );
  }

  if (status === "no-miembro") {
    return (
      <Panel title={a.joinTitle}>
        <p>{a.joinText(appName ?? "Zentux")}</p>
        <div className="z-actions">
          <a className="z-button" href={inviteUrl} target="_blank" rel="noreferrer">
            {a.join}
          </a>
          <a className="z-button z-button-quiet" href={start()}>
            {a.joined}
          </a>
        </div>
        <a className="z-link" href={start("&cambiar=1")}>
          {a.otherAccount}
        </a>
      </Panel>
    );
  }

  if (account && !appName) {
    return (
      <Panel title={account.name} image={account.avatar?.replace("size=128", "size=256")} animated={animatedAvatar(account.avatar)}>
        <p>{a.member}</p>
        {sub?.active ? (
          <p className="z-plan-status">
            <span className="z-plus-badge">{a.plusActive}</span>
            <span className="z-plan-detail">
              {(sub.plan && sub.plan in planNames ? planNames[sub.plan as keyof typeof planNames] : sub.plan)} · {a.frasesDia(sub.frasesDia)}
            </span>
            <Link className="z-link" href={localPath(lang, "/plus")}>
              {a.managePlus}
            </Link>
          </p>
        ) : sub ? (
          <p className="z-plan-status">
            <span className="z-plan-detail">{a.planFree}</span>
            <Link className="z-button z-button-quiet" href={localPath(lang, "/plus")}>
              {a.getPlus}
            </Link>
          </p>
        ) : null}
        <CloudAccount />
        <ul className="z-profile-apps" aria-label={a.yourApps}>
          {catalog
            .filter((item) => item.discord)
            .map((item) => (
              <li key={item.id}>
                <Image src={item.box} alt="" width={672} height={900} />
                <div>
                  <strong>{item.name}</strong>
                  <span>{a.latest(item.version ?? "")}</span>
                </div>
                <DownloadButton item={item} />
              </li>
            ))}
        </ul>
        <button type="button" className="z-link" onClick={() => void signOut()}>
          {a.signOut}
        </button>
      </Panel>
    );
  }

  return (
    <Panel title={status === "error" ? a.errorTitle : status === "cancelado" ? a.cancelledTitle : a.title}>
      <p>
        {status === "error"
          ? a.errorText
          : a.text}
      </p>
      <div className="z-actions">
        <a className="z-button" href={start()}>
          {status ? a.again : a.go}
        </a>
        <a className="z-link" href={inviteUrl} target="_blank" rel="noreferrer">
          {a.join}
        </a>
      </div>
      <p className="z-note">{a.note}</p>
    </Panel>
  );
}

/** Discord marca las fotos animadas con "a_" y las sirve también como GIF. */
function animatedAvatar(avatar: string | null) {
  return avatar?.includes("/a_") ? avatar.replace(".png?size=128", ".gif?size=256") : null;
}

type PanelProps = { title: string; image?: string | null; animated?: string | null; children: React.ReactNode };

function Panel({ title, image, animated, children }: PanelProps) {
  return (
    <section className="z-sign-in">
      <picture>
        {/* Quien pide menos movimiento en su sistema ve la foto quieta. */}
        {animated && <source srcSet={animated} media="(prefers-reduced-motion: no-preference)" />}
        <Image className={image ? "is-avatar" : undefined} src={image ?? "/carrete.webp"} alt="" width={image ? 112 : 716} height={image ? 112 : 858} priority />
      </picture>
      <h1>{title}</h1>
      {children}
    </section>
  );
}
