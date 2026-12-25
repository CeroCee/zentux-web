import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { DownloadButton } from "@/components/site/Catalog";
import { catalog, type CatalogItem } from "@/lib/catalog";
import { getProductUrl, seoProducts, siteUrl } from "@/lib/seo-products";

const catalogIds: Record<string, CatalogItem["id"]> = {
  "zentux-v7": "v7",
  "zentux-optimizer": "optimizer",
  "zentux-recorder": "macro",
};

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return seoProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = seoProducts.find((item) => item.slug === slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const url = getProductUrl(product.slug);

  return {
    title: product.title,
    description: product.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: product.title,
      description: product.description,
      url,
      siteName: "Zentux",
      type: "website",
      images: [
        {
          url: `${siteUrl}${product.image}`,
          alt: `${product.name} product image`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description: product.description,
      images: [`${siteUrl}${product.image}`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ProductSeoPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = seoProducts.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: product.operatingSystem,
    url: getProductUrl(product.slug),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  const item = catalog.find((entry) => entry.id === catalogIds[product.slug]);

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      {item && (
        <article className="z-item z-item-page">
          <div className="z-item-box">
            <Image src={item.box} alt={`Caja de ${item.name}`} width={672} height={900} priority />
          </div>
          <div className="z-item-text">
            <h1>{item.name}</h1>
            <p>{item.summary}</p>
            <ul>
              {item.details.map((detail) => (
                <li key={detail} style={{ borderColor: item.thread }}>{detail}</li>
              ))}
            </ul>
            <div className="z-actions">
              <DownloadButton item={item} />
              <Link className="z-link" href="/products">Ver todos los productos</Link>
            </div>
            <p className="z-note">
              {!item.download ? "Será gratis cuando salga" : item.discord ? "Gratis para miembros de nuestro Discord" : "Gratis, sin cuenta"}
              {item.version ? `. Versión ${item.version}` : ""}
            </p>
          </div>
        </article>
      )}
    </SiteShell>
  );
}
