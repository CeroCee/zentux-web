"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import TeamShowcase from "@/components/TeamShowcase";
import { RewardsPanel } from "@/components/RewardsPanel";
import { ProfileMenu } from "@/components/ProfileMenu";
import { ProfilePanel } from "@/components/ProfilePanel";
import { Catalog } from "@/components/site/Catalog";
import { License } from "@/components/site/License";
import { ProductDialog } from "@/components/site/ProductDialog";
import { Thread } from "@/components/site/Thread";
import { useTone } from "@/components/site/useTone";
import { catalog, type CatalogItem } from "@/lib/catalog";

const licenseApiBaseUrl = (
  process.env.NEXT_PUBLIC_LICENSE_API_URL ?? "https://zentuxlicenseserver2.onrender.com"
).replace(/\/+$/, "");
const licenseApiUrl = licenseApiBaseUrl;
const supportUrl = "https://guns.lol/cerocee";
const discordUrl = "https://discord.gg/KEWZHDQq6X";

type Tab = "Home" | "Products" | "Rewards" | "Reviews" | "FAQ" | "Meet The Team" | "Profile";
type LegalPanel = "privacy" | "terms" | "refunds";

const navigation: { tab: Tab; label: string }[] = [
  { tab: "Products", label: "Productos" },
  { tab: "Rewards", label: "Rewards" },
  { tab: "Reviews", label: "Reseñas" },
  { tab: "FAQ", label: "Preguntas" },
  { tab: "Meet The Team", label: "Equipo" },
];

const creatorVideos = [
  {
    creator: "Zhowtime13",
    platform: "TikTok",
    description: "Reseña y prueba jugando",
    embedUrl: "https://www.tiktok.com/embed/v2/7584919414978432276",
    videoUrl: "https://www.tiktok.com/@zhowt1m3/video/7584919414978432276",
    creatorUrl: "https://www.tiktok.com/@zhowt1m3",
  },
  {
    creator: "Darkxz_FVM",
    platform: "TikTok",
    description: "Instala Zentux Cursor y lo prueba en partida",
    embedUrl: "https://www.tiktok.com/embed/v2/7594255665476979976",
    videoUrl: "https://www.tiktok.com/@darkxz_fvm/video/7594255665476979976",
    creatorUrl: "https://www.tiktok.com/@darkxz_fvm",
  },
  {
    creator: "rdangel0880",
    platform: "TikTok",
    description: "Muestra de Zentux con la comunidad",
    embedUrl: "https://www.tiktok.com/embed/v2/7557904027854392587",
    videoUrl: "https://www.tiktok.com/@rdangel0880/video/7557904027854392587",
    creatorUrl: "https://www.tiktok.com/@rdangel0880",
  },
  {
    creator: "Zhowtime13",
    platform: "TikTok",
    description: "Prueba Zentux Cursor y v7 juntos",
    embedUrl: "https://www.tiktok.com/embed/v2/7602112098117700884",
    videoUrl: "https://www.tiktok.com/@zhowt1m3/video/7602112098117700884",
    creatorUrl: "https://www.tiktok.com/@zhowt1m3",
  },
  {
    creator: "1mspeedx",
    platform: "TikTok",
    description: "Zentux v7 en partida",
    embedUrl: "https://www.tiktok.com/embed/v2/7557722639482080524",
    videoUrl: "https://www.tiktok.com/@1mspeedx/video/7557722639482080524",
    creatorUrl: "https://www.tiktok.com/@1mspeedx",
  },
];

const questions = [
  {
    q: "¿Zentux es gratis?",
    a: "Zentux v6 y Zentux Cursor son gratis. Zentux v7 y Optimizer Pro necesitan una licencia activa, y una sola sirve para los dos.",
  },
  {
    q: "¿Me van a cobrar otra vez?",
    a: "Con Stripe la licencia se renueva sola hasta que canceles desde Mi perfil. Con PayPal pagas una vez y el acceso termina al acabar el periodo que elegiste.",
  },
  {
    q: "¿Cómo recibo mi licencia?",
    a: "Llega al correo que usaste para pagar. Cópiala y pégala en el programa para activarlo.",
  },
  {
    q: "¿Qué incluye la licencia?",
    a: "Zentux v7 y Zentux Optimizer Pro. Zentux Macro se añadirá cuando esté terminado.",
  },
  {
    q: "¿Zentux siempre sube los FPS?",
    a: "No. Ninguna herramienta puede garantizarlo en todos los juegos. Zentux ayuda a preparar el equipo y a reducir lo que le quita recursos.",
  },
  {
    q: "¿Dónde pido ayuda?",
    a: "En nuestro Discord. Ahí te ayudamos con la instalación, la licencia y cualquier problema con los programas.",
  },
];

type DiscordOnlineResponse = {
  success?: boolean;
  onlineCount?: number | null;
  fresh?: boolean;
};

const DISCORD_ONLINE_REFRESH_MS = 15000;

async function fetchDiscordOnlineCount() {
  const response = await fetch(`${licenseApiUrl}/api/site/discord-online`, {
    cache: "no-store",
  });
  if (!response.ok) return null;

  const data = (await response.json()) as DiscordOnlineResponse;
  if (data.success === false || data.fresh === false) return null;
  return typeof data.onlineCount === "number" ? data.onlineCount : null;
}


export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [legalPanel, setLegalPanel] = useState<LegalPanel | null>(null);
  const [openItem, setOpenItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const search = new URLSearchParams(window.location.search);
      if (search.get("tab") === "rewards") setActiveTab("Rewards");
      if (search.get("tab") === "profile") setActiveTab("Profile");
      if (search.get("tab") === "products") setActiveTab("Products");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadOnlineCount = async () => {
      const count = await fetchDiscordOnlineCount().catch(() => null);
      if (!cancelled) setOnlineCount(count);
    };

    void loadOnlineCount();
    const timer = window.setInterval(() => {
      void loadOnlineCount();
    }, DISCORD_ONLINE_REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("license_session");
    if (!sessionId) return;

    const storageKey = `zentux-license-result:${sessionId}`;
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, "1");

    const verifyLicenseCheckout = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
          const response = await fetch(`${licenseApiBaseUrl}/api/web/license/result`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId }),
          });
          if (response.ok) {
            const data = await response.json().catch(() => null);
            if (data?.status === "fulfilled") break;
          }
        } catch (error) {
          console.warn("License checkout verification failed:", error);
        }
        await new Promise((resolve) => window.setTimeout(resolve, 1500));
      }
    };

    void verifyLicenseCheckout();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paypal_success") !== "1") return;

    const subscriptionId = window.sessionStorage.getItem("zentux-paypal-subscription-id");
    if (!subscriptionId) return;

    const storageKey = `zentux-paypal-result:${subscriptionId}`;
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, "1");

    const verifyPayPalCheckout = async () => {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        try {
          const response = await fetch(`${licenseApiBaseUrl}/api/web/license/paypal/result`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subscriptionId }),
          });
          if (response.ok) {
            const data = await response.json().catch(() => null);
            if (data?.status === "fulfilled") {
              window.sessionStorage.removeItem("zentux-paypal-subscription-id");
              break;
            }
          }
        } catch (error) {
          console.warn("PayPal license checkout verification failed:", error);
        }
        await new Promise((resolve) => window.setTimeout(resolve, 1500));
      }
    };

    void verifyPayPalCheckout();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paypal_order_success") !== "1") return;

    const orderId = window.sessionStorage.getItem("zentux-paypal-order-id") || params.get("token");
    if (!orderId) return;

    const storageKey = `zentux-paypal-order-result:${orderId}`;
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, "1");

    const capturePayPalOrder = async () => {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        try {
          const response = await fetch(`${licenseApiBaseUrl}/api/web/license/paypal/order/capture`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
          });
          if (response.ok) {
            const data = await response.json().catch(() => null);
            if (data?.status === "fulfilled") {
              window.sessionStorage.removeItem("zentux-paypal-order-id");
              break;
            }
          }
        } catch (error) {
          console.warn("PayPal one-time license checkout verification failed:", error);
        }
        await new Promise((resolve) => window.setTimeout(resolve, 1500));
      }
    };

    void capturePayPalOrder();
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
            <ProfileMenu onOpenProfile={() => selectTab("Profile")} />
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

      {activeTab === "Home" && <HomePanel onProducts={() => selectTab("Products")} onOpen={setOpenItem} />}
      {activeTab === "Products" && (
        <div className="z-wrap z-page">
          <h1 className="z-title">Productos</h1>
          <div className="z-threaded">
            <Thread />
            <Catalog onOpen={setOpenItem} />
            <License />
          </div>
        </div>
      )}
      {activeTab === "Rewards" && (
        <div className="z-wrap z-page">
          <RewardsPanel onBackHome={() => selectTab("Home")} />
        </div>
      )}
      {activeTab === "Profile" && (
        <div className="z-wrap z-page z-dense">
          <ProfilePanel />
        </div>
      )}
      {activeTab === "Reviews" && <ReviewsPanel />}
      {activeTab === "FAQ" && <FaqPanel />}
      {activeTab === "Meet The Team" && (
        <div className="z-wrap z-page">
          <TeamShowcase />
        </div>
      )}

      <Footer onlineCount={onlineCount} selectTab={selectTab} onOpenLegal={setLegalPanel} />
      <LegalModal activePanel={legalPanel} onClose={() => setLegalPanel(null)} />
      <ProductDialog item={openItem} onClose={() => setOpenItem(null)} />
    </main>
  );
}

function HomePanel({ onProducts, onOpen }: { onProducts: () => void; onOpen: (item: CatalogItem) => void }) {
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

  const v7 = catalog[0];

  return (
    <div className="z-wrap z-threaded">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Thread />
      <section className="z-hero">
        <div>
          <h1>Hilamos fino para que juegues mejor</h1>
          <p>Autoclicker, optimizador y cursores para Windows. Unos van con licencia y otros son gratis.</p>
          <div className="z-actions">
            <a className="z-button" href={v7.download ?? undefined}>
              Descargar {v7.name}
            </a>
            <button type="button" className="z-link" onClick={onProducts}>
              Ver todos los productos
            </button>
          </div>
        </div>
        <div className="z-spool" data-thread="#c4161c" data-thread-x="0.34" data-thread-y="0.78">
          <Image src="/carrete.webp" alt="Carrete de hilo rojo con una aguja, el logo de Zentux" width={716} height={858} priority />
        </div>
      </section>
      <Catalog onOpen={onOpen} />
      <License />
    </div>
  );
}

function ReviewsPanel() {
  return (
    <div className="z-wrap z-page">
      <h1 className="z-title">Reseñas de creadores</h1>
      <p className="z-lead">Videos de jugadores que probaron Zentux.</p>
      <div className="z-videos">
        {creatorVideos.map((video) => (
          <article key={video.videoUrl}>
            <iframe
              src={video.embedUrl}
              title={`Video de ${video.creator} sobre Zentux`}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
            <h2>{video.creator}</h2>
            <p>{video.description}</p>
            <a className="z-link" href={video.videoUrl} target="_blank" rel="noreferrer">
              Ver en TikTok
            </a>
          </article>
        ))}
      </div>
      <section className="z-callout">
        <h2>¿Quieres hacer un video sobre Zentux?</h2>
        <a className="z-button" href={discordUrl} target="_blank" rel="noreferrer">
          Escríbenos en Discord
        </a>
      </section>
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
  onlineCount,
  selectTab,
  onOpenLegal,
}: {
  onlineCount: number | null;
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
            {onlineCount === null ? "Discord" : `Discord, ${onlineCount} en línea`}
          </a>
        </div>
        <div>
          <button type="button" onClick={() => onOpenLegal("terms")}>Términos</button>
          <button type="button" onClick={() => onOpenLegal("privacy")}>Privacidad</button>
          <button type="button" onClick={() => onOpenLegal("refunds")}>Reembolsos</button>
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

  const legalTitle =
    activePanel === "privacy"
      ? "Privacy Policy"
      : activePanel === "refunds"
        ? "No Refund Policy"
        : "Terms of Service";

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
          {activePanel === "refunds" && <NoRefundPolicyText />}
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
      <LegalSection title="1. License access">
        <p>
          Zentux premium products require an active license, obtained through a
          recurring Stripe subscription or a one-time PayPal purchase. Canceling
          a Stripe renewal preserves access until the paid period ends. If a
          license is expired, invalid, refunded, or cannot be verified
          by the license server, Pro features in supported Zentux apps may be
          locked until the license is active again.
        </p>
      </LegalSection>

      <LegalSection title="2. License key use">
        <p>
          Each license key is connected to your license access, whether purchased
          through Stripe or PayPal. You are responsible for keeping your license private. Sharing,
          reselling, leaking, or abusing license keys can lead to access being
          restricted.
        </p>
      </LegalSection>

      <LegalSection title="3. Performance tools">
        <p>
          Zentux apps can provide optimization, cleanup, game preparation,
          autoclicker controls, hotkeys, diagnostics, and related tools. Results
          can vary by device, game, drivers, Windows version, and background
          apps. Zentux does not guarantee a specific FPS increase or game
          outcome.
        </p>
      </LegalSection>

      <LegalSection title="4. Payments, renewals, and cancellation">
        <p>
          Stripe processes recurring subscriptions, which renew automatically until
          canceled. Use My Profile → License and renewal to open the Stripe
          cancellation portal. Access continues until the paid period ends.
          PayPal processes one-time payments for the selected access period,
          with no automatic renewal and no subscription to cancel. Pricing,
          taxes, and payment details are shown during checkout. Contact support
          if a recurring Stripe subscription does not appear in your profile.
        </p>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>
          You agree not to use Zentux products to damage systems, bypass
          security, attack services, or violate third-party terms. You are
          responsible for how you use the app on your own PC.
        </p>
      </LegalSection>

      <LegalSection title="6. Support">
        <p>
          Support is available through the official help links on this website.
          Response times can vary, but the goal is to help users activate,
          install, and understand the app safely.
        </p>
      </LegalSection>
    </>
  );
}

function PrivacyPolicyText() {
  return (
    <>
      <LegalSection title="1. Information collected">
        <p>
          Zentux may process the email used at checkout, license key status,
          subscription state, expiration date, and validation requests needed to
          unlock the app. The app may also send basic technical validation data
          so the server can confirm whether a license is active.
        </p>
      </LegalSection>

      <LegalSection title="2. Payments">
        <p>
          Payment information is handled by Stripe or PayPal. Zentux does not store your
          full card number, bank details, or payment credentials.
        </p>
      </LegalSection>

      <LegalSection title="3. License emails">
        <p>
          License delivery emails may be sent through Resend or another email
          provider. These emails include the license information needed to use
          Zentux apps.
        </p>
      </LegalSection>

      <LegalSection title="4. How information is used">
        <p>
          Information is used to validate license access, deliver licenses,
          provide support, protect against abuse, improve reliability, and keep
          premium features locked when the license is not active.
        </p>
      </LegalSection>

      <LegalSection title="5. Service providers">
        <p>
          Zentux may use third-party services such as Stripe and PayPal for payments,
          Render for server hosting, Resend for email delivery, GitHub for
          downloads, and Discord or support pages for customer help.
        </p>
      </LegalSection>

      <LegalSection title="6. Contact">
        <p>
          For privacy, license, or support questions, use the official help
          links on this website.
        </p>
      </LegalSection>
    </>
  );
}

function NoRefundPolicyText() {
  return (
    <>
      <LegalSection title="1. All sales are final">
        <p>
          Zentux sells digital license access. Because license keys and access
          are delivered digitally and can be used immediately after purchase,
          all completed purchases are final and non-refundable.
        </p>
      </LegalSection>

      <LegalSection title="2. Subscription renewals">
        <p>
          Stripe subscription payments that have already been processed are not
          refundable. You may cancel future renewals in My Profile; cancellation
          does not refund previous charges, and access continues until the paid
          period ends. PayPal purchases are one-time payments with no automatic
          renewal, so there is no subscription to cancel.
        </p>
      </LegalSection>

      <LegalSection title="3. Download or compatibility issues">
        <p>
          Refunds are not provided for issues caused by device compatibility,
          antivirus settings, Windows configuration, user setup, or failure to
          read product requirements. Support is available to help with
          installation, activation, and license access.
        </p>
      </LegalSection>

      <LegalSection title="4. Duplicate charges or delivery errors">
        <p>
          If you believe you were charged twice by mistake, paid but did not
          receive a license, or your license was not activated correctly,
          contact support with your payment email and receipt. Zentux may verify
          the payment and correct the license delivery or access issue.
        </p>
      </LegalSection>

      <LegalSection title="5. Chargebacks and abuse">
        <p>
          Filing a chargeback after receiving or using a license may result in
          the license being deactivated and access being restricted. Sharing,
          reselling, or abusing licenses can also lead to removal of access.
        </p>
      </LegalSection>
    </>
  );
}
