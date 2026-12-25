"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import TeamShowcase from "@/components/TeamShowcase";
import { AccountLink } from "@/components/site/AccountLink";
import { LanguagePicker, useLang, useTexts } from "@/components/site/idioma";
import { localPath } from "@/lib/idiomas";
import { Catalog } from "@/components/site/Catalog";
import { Shelf } from "@/components/site/Shelf";
import { ProductDialog } from "@/components/site/ProductDialog";
import { Thread } from "@/components/site/Thread";
import { useTone } from "@/components/site/useTone";
import { type CatalogItem } from "@/lib/catalog";

const supportUrl = "https://guns.lol/cerocee";
const discordUrl = "https://discord.gg/KEWZHDQq6X";

type Tab = "Home" | "Products" | "FAQ" | "Meet The Team";
type LegalPanel = "privacy" | "terms";

const navigation: { tab: Tab; label: "products" | "questions" | "team" }[] = [
  { tab: "Products", label: "products" },
  { tab: "FAQ", label: "questions" },
  { tab: "Meet The Team", label: "team" },
];

export function HomePage() {
  const t = useTexts();
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [legalPanel, setLegalPanel] = useState<LegalPanel | null>(null);
  const [openItem, setOpenItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const search = new URLSearchParams(window.location.search);
      if (search.get("tab") === "products") setActiveTab("Products");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useTone(activeTab);

  const selectTab = (tab: Tab) => {
    setActiveTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <main className="zentux-site">
      <header className="z-header">
        <div className="z-wrap z-header-row">
          <button type="button" className="z-brand" onClick={() => selectTab("Home")}>
            <Image src="/carrete.webp" alt="" width={26} height={31} priority />
            Zentux
          </button>
          <nav className={menuOpen ? "z-nav is-open" : "z-nav"} aria-label={t.mainNav} id="menu">
            {navigation.map(({ tab, label }) => (
              <button
                key={tab}
                type="button"
                aria-current={activeTab === tab ? "page" : undefined}
                onClick={() => selectTab(tab)}
              >
                {t[label]}
              </button>
            ))}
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

      {activeTab === "Home" && <HomePanel onOpen={setOpenItem} />}
      {activeTab === "Products" && (
        <div className="z-wrap z-page">
          <h1 className="z-title">{t.products}</h1>
          <div className="z-threaded">
            <Thread />
            <Catalog onOpen={setOpenItem} />
          </div>
        </div>
      )}
      {activeTab === "FAQ" && <FaqPanel />}
      {activeTab === "Meet The Team" && (
        <div className="z-wrap z-page">
          <TeamShowcase />
        </div>
      )}

      <Footer selectTab={selectTab} onOpenLegal={setLegalPanel} />
      <LegalModal activePanel={legalPanel} onClose={() => setLegalPanel(null)} />
      <ProductDialog item={openItem} onClose={() => setOpenItem(null)} />
    </main>
  );
}

function HomePanel({ onOpen }: { onOpen: (item: CatalogItem) => void }) {
  const t = useTexts();
  const lang = useLang();
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Zentux",
      url: "https://zentux.gg",
      logo: "https://zentux.gg/logo-web.png",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Zentux",
      alternateName: "Zentux Gaming Tools",
      url: "https://zentux.gg",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Zentux v7",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows",
      url: `https://zentux.gg${localPath(lang, "/products/zentux-v7")}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Zentux Optimizer",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows",
      url: `https://zentux.gg${localPath(lang, "/products/zentux-optimizer")}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Zentux Recorder",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows",
      url: `https://zentux.gg${localPath(lang, "/products/zentux-recorder")}`,
    },
  ];


  return (
    <div className="z-wrap z-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="z-home-intro">
        <h1>{t.homeTitle}</h1>
        <p>{t.homeText}</p>
      </div>
      <Shelf onOpen={onOpen} />
    </div>
  );
}

function FaqPanel() {
  const t = useTexts();
  return (
    <div className="z-wrap z-page z-narrow">
      <h1 className="z-title">{t.faqTitle}</h1>
      <div className="z-faq">
        {t.faq.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function Footer({
  selectTab,
  onOpenLegal,
}: {
  selectTab: (tab: Tab) => void;
  onOpenLegal: (panel: LegalPanel) => void;
}) {
  const t = useTexts();
  return (
    <footer className="z-footer">
      <div className="z-wrap z-footer-row">
        <div>
          <strong>Zentux</strong>
          <p>{t.footer}</p>
        </div>
        <div>
          <button type="button" onClick={() => selectTab("Products")}>{t.products}</button>
          <button type="button" onClick={() => selectTab("FAQ")}>{t.questions}</button>
          <a href={supportUrl} target="_blank" rel="noreferrer">{t.help}</a>
          <a href={discordUrl} target="_blank" rel="noreferrer">
            Discord
          </a>
        </div>
        <div>
          <button type="button" onClick={() => onOpenLegal("terms")}>{t.terms}</button>
          <button type="button" onClick={() => onOpenLegal("privacy")}>{t.privacy}</button>
        </div>
      </div>
      <p className="z-wrap z-copyright">© 2026 Zentux</p>
    </footer>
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
      <section className="zentux-legal-modal max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-[#242428]">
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
