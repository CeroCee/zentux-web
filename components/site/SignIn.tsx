"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { catalog } from "@/lib/catalog";
import { DownloadButton } from "./Catalog";
import { useAccount } from "./useAccount";

const inviteUrl = "https://discord.gg/KEWZHDQq6X";
const appNames: Record<string, string> = { v7: "Zentux v7", optimizer: "Optimizer Pro" };
const noChanges = () => () => {};

export function SignIn() {
  const { account, signOut } = useAccount();
  // La página se genera una sola vez para todos: la dirección se lee en el navegador.
  const search = useSyncExternalStore(noChanges, () => window.location.search, () => null);
  if (search === null || account === undefined) return <section className="z-sign-in" aria-busy="true" />;

  const params = new URLSearchParams(search);
  const status = params.get("estado") ?? "";
  const app = params.get("app") ?? "";
  const challenge = params.get("reto") ?? "";
  const appName = appNames[app];
  const start = (extra = "") =>
    `/api/entrar?${new URLSearchParams(appName && challenge ? { app, reto: challenge } : {})}${extra}`;

  if (status === "app") {
    return (
      <Panel title="Listo, ya puedes jugar">
        <p>Entraste con Discord. Cierra esta pestaña y vuelve al programa.</p>
      </Panel>
    );
  }

  if (status === "no-miembro") {
    return (
      <Panel title="Te falta un paso">
        <p>
          {appName ?? "Zentux"} es gratis para quienes están en nuestro Discord, y esta cuenta todavía no está. Únete y
          vuelve a esta página.
        </p>
        <div className="z-actions">
          <a className="z-button" href={inviteUrl} target="_blank" rel="noreferrer">
            Unirme al Discord
          </a>
          <a className="z-button z-button-quiet" href={start()}>
            Ya me uní
          </a>
        </div>
        <a className="z-link" href={start("&cambiar=1")}>
          Usar otra cuenta de Discord
        </a>
      </Panel>
    );
  }

  if (account && !appName) {
    return (
      <Panel title={account.name} image={account.avatar?.replace("size=128", "size=256")}>
        <p>Miembro del Discord de Zentux</p>
        <ul className="z-profile-apps" aria-label="Tus programas">
          {catalog
            .filter((item) => item.discord)
            .map((item) => (
              <li key={item.id}>
                <Image src={item.box} alt="" width={672} height={900} />
                <div>
                  <strong>{item.name}</strong>
                  <span>Última versión: {item.version}</span>
                </div>
                <DownloadButton item={item} />
              </li>
            ))}
        </ul>
        <button type="button" className="z-link" onClick={() => void signOut()}>
          Cerrar sesión
        </button>
      </Panel>
    );
  }

  return (
    <Panel title={status === "error" ? "No se pudo entrar" : status === "cancelado" ? "No llegaste a entrar" : "Entra con Discord"}>
      <p>
        {status === "error"
          ? "Discord no respondió como esperábamos. Prueba otra vez; si sigue igual, vuelve a abrir el programa."
          : "Zentux v7 y Optimizer Pro son gratis para quienes están en nuestro Discord."}
      </p>
      <div className="z-actions">
        <a className="z-button" href={start()}>
          {status ? "Probar otra vez" : "Continuar con Discord"}
        </a>
        <a className="z-link" href={inviteUrl} target="_blank" rel="noreferrer">
          Unirme al Discord
        </a>
      </div>
      <p className="z-note">Solo vemos tu nombre, tu foto y si estás en el servidor de Zentux.</p>
    </Panel>
  );
}

function Panel({ title, image, children }: { title: string; image?: string | null; children: React.ReactNode }) {
  return (
    <section className="z-sign-in">
      <Image className={image ? "is-avatar" : undefined} src={image ?? "/carrete.webp"} alt="" width={image ? 88 : 716} height={image ? 88 : 858} priority />
      <h1>{title}</h1>
      {children}
    </section>
  );
}
