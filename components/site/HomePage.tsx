"use client";

import { useEffect, useState } from "react";
import TeamShowcase from "@/components/TeamShowcase";
import { useLang, useTexts } from "@/components/site/idioma";
import { ProductDialog } from "@/components/site/ProductDialog";
import { Shelf } from "@/components/site/Shelf";
import { SiteShell, type Tab } from "@/components/site/SiteShell";
import { type CatalogItem } from "@/lib/catalog";
import { localPath } from "@/lib/idiomas";

export function HomePage() {
  const lang = useLang();
  const [tab, setTab] = useState<Tab>("home");
  const [openItem, setOpenItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const asked = new URLSearchParams(window.location.search).get("tab");
      if (asked === "faq" || asked === "team") setTab(asked);
      // Enlaces viejos: los productos tienen ahora una sola página.
      if (asked === "products") window.location.replace(localPath(lang, "/products"));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [lang]);

  const selectTab = (next: Tab) => {
    setTab(next);
    window.history.replaceState(null, "", localPath(lang, "/") + (next === "home" ? "" : `?tab=${next}`));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <SiteShell tab={tab} onTab={selectTab} bare>
      {tab === "home" && <HomePanel onOpen={setOpenItem} />}
      {tab === "faq" && <FaqPanel />}
      {tab === "team" && (
        <div className="z-wrap z-page">
          <TeamShowcase />
        </div>
      )}
      <ProductDialog item={openItem} onClose={() => setOpenItem(null)} />
    </SiteShell>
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
