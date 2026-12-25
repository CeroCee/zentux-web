import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "@/components/site/Catalog";
import { SiteShell } from "@/components/site/SiteShell";
import { siteUrl } from "@/lib/seo-products";
import { catalog } from "@/lib/catalog";

const slugs: Partial<Record<(typeof catalog)[number]["id"], string>> = {
  v7: "zentux-v7",
  optimizer: "zentux-optimizer",
  macro: "zentux-recorder",
};

export const metadata: Metadata = {
  title: "Zentux Products | Windows Gaming Tools",
  description:
    "Explore official Zentux Gaming Tools for Windows, including Zentux v7, Zentux Optimizer and Zentux Recorder.",
  alternates: {
    canonical: `${siteUrl}/products`,
  },
  openGraph: {
    title: "Zentux Products | Windows Gaming Tools",
    description:
      "Explore official Zentux Gaming Tools for Windows, including Zentux v7, Zentux Optimizer and Zentux Recorder.",
    url: `${siteUrl}/products`,
    siteName: "Zentux",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ProductsPage() {
  return (
    <SiteShell>
      <h1 className="z-title">Productos</h1>
      <ul className="z-shelf">
        {catalog.map((item) => {
          const slug = slugs[item.id];
          const box = <Image src={item.box} alt="" width={672} height={900} />;
          return (
            <li key={item.id}>
              {slug ? <Link href={`/products/${slug}`} aria-label={item.name}>{box}</Link> : box}
              <h2>{slug ? <Link href={`/products/${slug}`}>{item.name}</Link> : item.name}</h2>
              <p>{item.summary}</p>
              <DownloadButton item={item} />
            </li>
          );
        })}
      </ul>
    </SiteShell>
  );
}
