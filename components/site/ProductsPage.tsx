"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { catalog, slugs } from "@/lib/catalog";
import { localPath } from "@/lib/idiomas";
import { DownloadButton } from "./DownloadButton";
import { useLang, useTexts } from "./idioma";
import { SiteShell } from "./SiteShell";

export function ProductsPage() {
  const lang = useLang();
  const t = useTexts();
  return (
    <SiteShell>
      <h1 className="z-title">{t.products}</h1>
      <p className="z-lead">
        <Link className="z-link" href={localPath(lang, "/instalar")}>{t.install.title}</Link>
      </p>
      <ul className="z-shelf">
        {catalog.map((item) => {
          const slug = slugs[item.id];
          const box = <Image src={item.box} alt="" width={672} height={900} />;
          return (
            <li key={item.id} style={{ "--accent": item.thread } as CSSProperties}>
              {slug ? <Link href={localPath(lang, `/products/${slug}`)} aria-label={item.name}>{box}</Link> : box}
              <h2>{slug ? <Link href={localPath(lang, `/products/${slug}`)}>{item.name}</Link> : item.name}</h2>
              <p>{t.catalog[item.id].summary}</p>
              <DownloadButton item={item} />
            </li>
          );
        })}
      </ul>
    </SiteShell>
  );
}
