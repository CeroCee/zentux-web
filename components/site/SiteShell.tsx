"use client";

import Image from "next/image";
import Link from "next/link";
import { localPath } from "@/lib/idiomas";
import { AccountLink } from "./AccountLink";
import { LanguagePicker, useLang, useTexts } from "./idioma";

/** Marco de las páginas con dirección propia (/products). */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  const t = useTexts();
  return (
    <main className="zentux-site">
      <header className="z-header">
        <div className="z-wrap z-header-row">
          <Link href={localPath(lang, "/")} className="z-brand">
            <Image src="/carrete.webp" alt="" width={26} height={31} priority />
            Zentux
          </Link>
          <nav className="z-shell-nav" aria-label={t.mainNav}>
            <Link href={localPath(lang, "/products")}>{t.products}</Link>
          </nav>
          <div className="z-header-end">
            <LanguagePicker />
            <AccountLink />
          </div>
        </div>
      </header>
      <div className="z-wrap z-page">{children}</div>
    </main>
  );
}
