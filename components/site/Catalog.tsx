"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { catalog, type CatalogItem } from "@/lib/catalog";
import { demos } from "./demos";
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

export function Catalog({ onOpen }: { onOpen: (item: CatalogItem) => void }) {
  const t = useTexts();
  return (
    <div className="z-catalog" id="productos">
      {catalog.map((item) => {
        const demo = demos[item.id];
        return (
        <section key={item.id} data-tone={item.tone} style={{ "--hilo": item.thread } as CSSProperties} aria-labelledby={`producto-${item.id}`}>
          <div className="z-item">
          <div className="z-item-box" data-thread={item.thread}>
            <Image src={item.box} alt={t.boxOf(item.name)} width={672} height={900} loading="eager" />
          </div>
          <div className="z-item-text">
            <h2 id={`producto-${item.id}`}>{item.name}</h2>
            <p>{t.catalog[item.id].summary}</p>
            <div className="z-actions">
              <DownloadButton item={item} />
              <button type="button" className="z-link" onClick={() => onOpen(item)}>
                {item.video ? t.detailsVideo : t.details}
              </button>
            </div>
            <p className="z-note">
              {!item.download ? t.freeLater : item.discord ? t.freeMembers : t.freeNoAccount}
              {item.version ? `. ${t.version(item.version)}` : ""}
            </p>
          </div>
          </div>
          {demo && (
            <div className="z-try">
              <div className="z-try-panel">
                <h3>{demo.title(t)}</h3>
                {demo.element}
              </div>
            </div>
          )}
        </section>
        );
      })}
    </div>
  );
}
