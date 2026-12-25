"use client";

import Image from "next/image";
import Link from "next/link";
import type { CatalogItem } from "@/lib/catalog";
import { localPath } from "@/lib/idiomas";
import { DownloadButton } from "./DownloadButton";
import { useLang, useTexts } from "./idioma";

export function ProductArticle({ item }: { item: CatalogItem }) {
  const lang = useLang();
  const t = useTexts();
  return (
    <article className="z-item z-item-page">
  <div className="z-item-box">
    <Image src={item.box} alt={t.boxOf(item.name)} width={672} height={900} priority />
  </div>
  <div className="z-item-text">
    <h1>{item.name}</h1>
    <p>{t.catalog[item.id].summary}</p>
    <ul>
      {t.catalog[item.id].details.map((detail) => (
        <li key={detail} style={{ borderColor: item.thread }}>{detail}</li>
      ))}
    </ul>
    <div className="z-actions">
      <DownloadButton item={item} />
      <Link className="z-link" href={localPath(lang, "/instalar")}>{t.install.title}</Link>
    </div>
    <p className="z-note">
      {!item.download ? t.freeLater : item.discord ? t.freeMembers : t.freeNoAccount}
          {item.version ? `. ${t.version(item.version)}` : ""}
    </p>
  </div>
</article>
  );
}
