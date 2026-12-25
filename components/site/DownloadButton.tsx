"use client";

import type { CatalogItem } from "@/lib/catalog";
import { useTexts } from "./idioma";

export function DownloadButton({ item }: { item: CatalogItem }) {
  const t = useTexts();
  if (!item.download) {
    return (
      <span className="z-button z-button-off" aria-disabled="true">
        {t.notYet}
      </span>
    );
  }
  return (
    <a className="z-button" href={item.download}>
      {t.download}
    </a>
  );
}
