"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "./DownloadButton";
import TeamShowcase from "@/components/TeamShowcase";
import { useLang, useTexts } from "@/components/site/idioma";
import { Preguntas } from "@/components/site/Preguntas";
import { ProductDialog } from "@/components/site/ProductDialog";
import { Shelf } from "@/components/site/Shelf";
import { SiteShell, type Tab } from "@/components/site/SiteShell";
import { catalog, type CatalogItem } from "@/lib/catalog";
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
      {tab === "faq" && <Preguntas />}
      {tab === "team" && (
        <div className="z-wrap z-page">
          <TeamShowcase />
        </div>
      )}
      <ProductDialog item={openItem} onClose={() => setOpenItem(null)} />
    </SiteShell>
  );
}

const featured = catalog.find(item => item.id === "v7")!;

function Spotlight() {
  const lang = useLang();
  const t = useTexts();
  const copy = {
    es: ["Tu autoclicker. A tu ritmo.", "Funciones"],
    en: ["Your autoclicker. Your pace.", "Features"],
    pt: ["Seu autoclicker. Seu ritmo.", "Recursos"],
  }[lang];

  return (
    <section className="z-spotlight" aria-labelledby="featured-title">
      <Image className="z-spool" src="/zentux-studio.webp" width={1100} height={1100} alt="" preload />
      <div className="z-spotlight-title">
        <h1 id="featured-title">{featured.name}</h1>
        <p>{copy[0]}</p>
      </div>
      <nav aria-label={featured.name}>
        <Link href={localPath(lang, "/products/zentux-v7")}>{copy[1]}</Link>
        <Link href={localPath(lang, "/cloud")}>Zentux Cloud</Link>
        <DownloadButton item={featured} />
      </nav>
      <a className="z-explore" href="#catalog" aria-label={t.products}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="m5 9 7 7 7-7" />
        </svg>
      </a>
    </section>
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Spotlight />
      <div className="z-wrap z-home" id="catalog">
        <div className="z-home-intro">
          <h2>{t.homeTitle}</h2>
          <p>{t.homeText}</p>
        </div>
        <Shelf onOpen={onOpen} />
      </div>
    </>
  );
}
