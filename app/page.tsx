"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import TeamShowcase from "@/components/TeamShowcase";
import { AccountLink } from "@/components/site/AccountLink";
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

const navigation: { tab: Tab; label: string }[] = [
  { tab: "Products", label: "Productos" },
  { tab: "FAQ", label: "Preguntas" },
  { tab: "Meet The Team", label: "Equipo" },
];

const questions = [
  {
    q: "¿Zentux es gratis?",
    a: "Sí, todos los programas. No hay licencias ni pagos.",
  },
  {
    q: "¿Qué necesito para abrir v7 y Optimizer Pro?",
    a: "Estar en el Discord de Zentux, que también es gratis. La primera vez, el programa abre esta página, entras con tu cuenta de Discord y listo. Zentux v6 y Cursor no piden cuenta.",
  },
  {
    q: "Tenía una licencia de pago, ¿qué hago?",
    a: "Ya no la necesitas. Si todavía te llega algún cobro, escríbenos por Discord para cancelarlo.",
  },
  {
    q: "¿Zentux siempre sube los FPS?",
    a: "No. Ninguna herramienta puede garantizarlo en todos los juegos. Zentux ayuda a preparar el equipo y a reducir lo que le quita recursos.",
  },
  {
    q: "¿Dónde pido ayuda?",
    a: "En nuestro Discord. Ahí te ayudamos con la instalación y cualquier problema con los programas.",
  },
];

export default function Home() {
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
          <nav className={menuOpen ? "z-nav is-open" : "z-nav"} aria-label="Principal" id="menu">
            {navigation.map(({ tab, label }) => (
              <button
                key={tab}
                type="button"
                aria-current={activeTab === tab ? "page" : undefined}
                onClick={() => selectTab(tab)}
              >
                {label}
              </button>
            ))}
            <a href={supportUrl} target="_blank" rel="noreferrer">
              Ayuda
            </a>
          </nav>
          <div className="z-header-end">
            <AccountLink />
            <button
              type="button"
              className="z-menu-button"
              aria-expanded={menuOpen}
              aria-controls="menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "Cerrar" : "Menú"}
            </button>
          </div>
        </div>
      </header>

      {activeTab === "Home" && <HomePanel onOpen={setOpenItem} />}
      {activeTab === "Products" && (
        <div className="z-wrap z-page">
          <h1 className="z-title">Productos</h1>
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
      url: "https://zentux.gg/products/zentux-v7",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Zentux Optimizer",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows",
      url: "https://zentux.gg/products/zentux-optimizer",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Zentux Recorder",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows",
      url: "https://zentux.gg/products/zentux-recorder",
    },
  ];


  return (
    <div className="z-wrap z-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="z-home-intro">
        <h1>Programas gratis para jugar mejor en Windows</h1>
        <p>Toca uno para verlo y probarlo.</p>
      </div>
      <Shelf onOpen={onOpen} />
    </div>
  );
}

function FaqPanel() {
  return (
    <div className="z-wrap z-page z-narrow">
      <h1 className="z-title">Preguntas frecuentes</h1>
      <div className="z-faq">
        {questions.map(({ q, a }) => (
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
  return (
    <footer className="z-footer">
      <div className="z-wrap z-footer-row">
        <div>
          <strong>Zentux</strong>
          <p>
            Marca independiente de programas para Windows. No está afiliada a Microsoft, Roblox, Intel, AMD ni NVIDIA.
          </p>
        </div>
        <div>
          <button type="button" onClick={() => selectTab("Products")}>Productos</button>
          <button type="button" onClick={() => selectTab("FAQ")}>Preguntas</button>
          <a href={supportUrl} target="_blank" rel="noreferrer">Ayuda</a>
          <a href={discordUrl} target="_blank" rel="noreferrer">
            Discord
          </a>
        </div>
        <div>
          <button type="button" onClick={() => onOpenLegal("terms")}>Términos</button>
          <button type="button" onClick={() => onOpenLegal("privacy")}>Privacidad</button>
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
  if (!activePanel) {
    return null;
  }

  const legalTitle = activePanel === "privacy" ? "Privacidad" : "Términos";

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
            Cerrar
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-6 sm:px-8">
          {activePanel === "privacy" && <PrivacyPolicyText />}
          {activePanel === "terms" && <TermsOfServiceText />}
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

function TermsOfServiceText() {
  return (
    <>
      <LegalSection title="Uso gratuito">
        <p>Los programas de Zentux son gratis. No necesitas licencia ni pago. Para usar Zentux v7 y Optimizer Pro tienes que iniciar sesión con Discord y ser miembro del servidor de Zentux. Podemos dejar de ofrecer o desactivar un programa en cualquier momento.</p>
      </LegalSection>
      <LegalSection title="Resultados">
        <p>Los resultados cambian según el equipo, el juego, los drivers y la versión de Windows. Zentux no garantiza un aumento concreto de FPS ni un resultado en el juego.</p>
      </LegalSection>
      <LegalSection title="Uso responsable">
        <p>No uses Zentux para dañar equipos, saltarte medidas de seguridad, atacar servicios o incumplir las normas de otros. Algunos juegos no permiten autoclickers ni macros: revisa sus reglas antes de usarlos.</p>
      </LegalSection>
      <LegalSection title="Ayuda">
        <p>Te ayudamos por los enlaces oficiales de esta página. El tiempo de respuesta puede variar.</p>
      </LegalSection>
    </>
  );
}

function PrivacyPolicyText() {
  return (
    <>
      <LegalSection title="Entrar con Discord">
        <p>
          Al entrar con Discord recibimos tu ID, tu nombre, tu foto y tus datos de miembro en el servidor de Zentux, solo para
          comprobar que estás en él. No vemos tu contraseña, tu correo ni tus otros servidores, y no guardamos esos datos en
          una base de datos: tu ID, nombre y foto quedan en una sesión de 30 días en tu navegador y en el programa.
        </p>
      </LegalSection>
      <LegalSection title="Servicios que usamos">
        <p>La página está alojada en Cloudflare y las descargas en GitHub. Los dos reciben datos técnicos de la conexión, como tu dirección IP. Zentux v7 y Optimizer Pro consultan GitHub para saber si hay una versión nueva y si el programa sigue disponible.</p>
      </LegalSection>
      <LegalSection title="Si antes compraste una licencia">
        <p>Los pagos los procesaron Stripe o PayPal, y ellos conservan el registro. Zentux no guarda los datos completos de tu tarjeta. Si tienes dudas sobre un cobro, escríbenos.</p>
      </LegalSection>
    </>
  );
}
