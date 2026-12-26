import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/site/idioma";
import { ProductArticle } from "@/components/site/ProductArticle";
import { SiteShell } from "@/components/site/SiteShell";
import { catalog, slugs, type CatalogItem } from "./catalog";
import { alternates, htmlLang, localPath, ogLocale, redirectScript, type Lang } from "./idiomas";
import { texts } from "./textos";

const siteUrl = "https://zentux.gg";
const shareImage = `${siteUrl}/compartir.jpg`;
const images: Partial<Record<CatalogItem["id"], string>> = { optimizer: "/producto.png" };

/** Lo que Google y las redes muestran de una página, en su idioma. */
function pageMetadata(lang: Lang, path: string, title: string, description: string, image = shareImage): Metadata {
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: {
      title,
      description,
      url: `${siteUrl}${localPath(lang, path)}`,
      siteName: "Zentux",
      locale: ogLocale[lang],
      type: "website",
      images: [image === shareImage ? { url: image, width: 1200, height: 630, alt: texts[lang].shareAlt } : { url: image }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const rootMetadata = (lang: Lang): Metadata => ({
  applicationName: "Zentux",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  ...pageMetadata(lang, "/", texts[lang].siteTitle, texts[lang].siteDescription),
});

export const productsMetadata = (lang: Lang) =>
  pageMetadata(lang, "/products", texts[lang].productsTitle, texts[lang].productsDescription);

export const installMetadata = (lang: Lang) =>
  pageMetadata(lang, "/instalar", `${texts[lang].install.title} | Zentux`, texts[lang].install.desc);

export const signInMetadata = (lang: Lang): Metadata => ({
  title: `${texts[lang].signIn} | Zentux`,
  description: texts[lang].signInDescription,
  robots: { index: false },
  alternates: { canonical: `${siteUrl}${localPath(lang, "/entrar")}` },
});

const plansTitle: Record<Lang, string> = { es: "Planes", en: "Plans", pt: "Planos" };

export const plansMetadata = (lang: Lang): Metadata => ({
  title: `${plansTitle[lang]} | Zentux`,
  robots: { index: false },
  alternates: { canonical: `${siteUrl}${localPath(lang, "/planes")}` },
});

export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={htmlLang[lang]}>
      {lang === "es" && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
        </head>
      )}
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}

export type ProductProps = { params: Promise<{ slug: string }> };

const findItem = (slug: string) => catalog.find((item) => slugs[item.id] === slug);
export const productParams = () => Object.values(slugs).map((slug) => ({ slug }));

export async function productMetadata(lang: Lang, { params }: ProductProps): Promise<Metadata> {
  const { slug } = await params;
  const item = findItem(slug);
  if (!item) return { robots: { index: false, follow: false } };
  const text = texts[lang].catalog[item.id];
  const image = images[item.id];
  return pageMetadata(lang, `/products/${slug}`, text.title, text.summary, image ? `${siteUrl}${image}` : undefined);
}

export async function ProductPage({ lang, params }: ProductProps & { lang: Lang }) {
  const { slug } = await params;
  const item = findItem(slug);
  if (!item) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: item.name,
    description: texts[lang].catalog[item.id].summary,
    inLanguage: htmlLang[lang],
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Windows",
    url: `${siteUrl}${localPath(lang, `/products/${slug}`)}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ProductArticle item={item} />
    </SiteShell>
  );
}
