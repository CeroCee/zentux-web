"use client";

import Link from "next/link";
import { localPath } from "@/lib/idiomas";
import { useLang, useTexts } from "./idioma";
import { InstallGuide } from "./InstallGuide";
import { SiteShell } from "./SiteShell";

const discordUrl = "https://discord.gg/KEWZHDQq6X";

export function InstallPage() {
  const lang = useLang();
  const { install: t, products } = useTexts();
  return (
    <SiteShell>
      <h1 className="z-title">{t.title}</h1>
      <p className="z-lead">{t.text}</p>
      <InstallGuide />
      <section className="z-warnings">
        <h2>{t.other}</h2>
        <div>
          <h3>{t.virus}</h3>
          <p>{t.virusText}</p>
        </div>
        <div>
          <h3>{t.block}</h3>
          <p>{t.blockText}</p>
        </div>
      </section>
      <section className="z-verify">
        <h2>{t.verify}</h2>
        <p>{t.verifyText}</p>
        <code className="z-hash">{t.hash}</code>
        <p className="z-ask-note">{t.verifyHow}</p>
      </section>
      <div className="z-actions">
        <Link className="z-button" href={localPath(lang, "/products")}>
          {products}
        </Link>
        <a className="z-link" href={discordUrl} target="_blank" rel="noreferrer">
          {t.ask}
        </a>
      </div>
      <p className="z-ask-note">{t.only}</p>
    </SiteShell>
  );
}
