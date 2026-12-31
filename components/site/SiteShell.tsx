"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { localPath } from "@/lib/idiomas";
import { AccountLink } from "./AccountLink";
import { LanguagePicker, useLang, useTexts } from "./idioma";

const supportUrl = "https://guns.lol/cerocee";
const discordUrl = "https://discord.gg/KEWZHDQq6X";

export type Tab = "home" | "faq" | "team";
type LegalPanel = "privacy" | "terms";

function reflect(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
  const card = event.target.closest<HTMLElement>(".z-shelf li, .z-plan, .z-freeplus > div, .z-team article, .z-item-page");
  if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  card.style.setProperty("--mx", x * 100 + "%");
  card.style.setProperty("--my", y * 100 + "%");
  card.style.setProperty("--rx", (0.5 - y) * 5 + "deg");
  card.style.setProperty("--ry", (x - 0.5) * 6 + "deg");
}

/** Cabecera y pie de toda la web. La portada cambia de apartado sin recargar (onTab). */
export function SiteShell({ children, tab, onTab, bare }: { children: ReactNode; tab?: Tab; onTab?: (tab: Tab) => void; bare?: boolean }) {
  const lang = useLang();
  const t = useTexts();
  const products = localPath(lang, "/products");
  const pathname = usePathname();
  const inProducts = pathname.startsWith(products);
  const [menuOpen, setMenuOpen] = useState(false);
  const [legalPanel, setLegalPanel] = useState<LegalPanel | null>(null);

  const toTab = (next: Tab) => ({
    href: localPath(lang, "/") + (next === "home" ? "" : `?tab=${next}`),
    "aria-current": tab === next ? ("page" as const) : undefined,
    onClick: (event: MouseEvent) => {
      setMenuOpen(false);
      if (!onTab || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      onTab(next);
    },
  });

  return (
    <main className="zentux-site" onPointerMove={reflect}>
      <header className="z-header">
        <div className="z-wrap z-header-row">
          <Link {...toTab("home")} className="z-brand">
            <Image src="/carrete.webp" alt="" width={26} height={31} priority />
            Zentux
          </Link>
          <nav className={menuOpen ? "z-nav is-open" : "z-nav"} aria-label={t.mainNav} id="menu">
            <Link href={products} aria-current={inProducts ? "page" : undefined} onClick={() => setMenuOpen(false)}>
              {t.products}
            </Link>
            <Link href={localPath(lang, "/plus")} aria-current={/\/(plus|cloud)$/.test(pathname) ? "page" : undefined}>
              {{ es: "Planes", en: "Plans", pt: "Planos" }[lang]}
            </Link>
            <Link {...toTab("faq")}>{t.questions}</Link>
            <Link {...toTab("team")}>{t.team}</Link>
            <a href={supportUrl} target="_blank" rel="noreferrer">
              {t.help}
            </a>
          </nav>
          <div className="z-header-end">
            <LanguagePicker />
            <AccountLink />
            <button
              type="button"
              className="z-menu-button"
              aria-expanded={menuOpen}
              aria-controls="menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? t.close : t.menu}
            </button>
          </div>
        </div>
      </header>

      {bare ? children : <div className="z-wrap z-page">{children}</div>}

      <footer className="z-footer">
        <div className="z-wrap z-footer-row">
          <div>
            <strong>Zentux</strong>
            <p>{t.footer}</p>
          </div>
          <div>
            <Link href={products}>{t.products}</Link>
            <Link href={localPath(lang, "/instalar")}>{t.install.title}</Link>
            <Link {...toTab("faq")}>{t.questions}</Link>
            <a href={supportUrl} target="_blank" rel="noreferrer">{t.help}</a>
            <a href={discordUrl} target="_blank" rel="noreferrer">
              Discord
            </a>
          </div>
          <div>
            <button type="button" onClick={() => setLegalPanel("terms")}>{t.terms}</button>
            <button type="button" onClick={() => setLegalPanel("privacy")}>{t.privacy}</button>
          </div>
        </div>
        <p className="z-wrap z-copyright">© 2026 Zentux</p>
      </footer>
      <LegalModal activePanel={legalPanel} onClose={() => setLegalPanel(null)} />
    </main>
  );
}

function LegalModal({
  activePanel,
  onClose,
}: {
  activePanel: LegalPanel | null;
  onClose: () => void;
}) {
  const t = useTexts();
  if (!activePanel) {
    return null;
  }

  const legalTitle = activePanel === "privacy" ? t.privacy : t.terms;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 px-4 py-6">
      <section className="zentux-legal-modal max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-[#101012]">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div>
            <h2 className="mt-2 text-3xl font-semibold text-white">
              {legalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white transition hover:bg-white hover:text-black"
          >
            {t.close}
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-6 sm:px-8">
          {(activePanel === "privacy" ? t.privacyText : t.termsText).map(({ title, text }) => (
            <LegalSection key={title} title={title}>
              <p>{text}</p>
            </LegalSection>
          ))}
        </div>
      </section>
    </div>
  );
}

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="mt-3 space-y-3 text-sm font-semibold leading-7 text-[#a9a7a6]">
        {children}
      </div>
    </section>
  );
}
