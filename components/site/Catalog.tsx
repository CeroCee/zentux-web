"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { catalog, type CatalogItem } from "@/lib/catalog";
import { demos } from "./demos";

export function DownloadButton({ item }: { item: CatalogItem }) {
  if (!item.download) {
    return (
      <span className="z-button z-button-off" aria-disabled="true">
        Todavía no disponible
      </span>
    );
  }
  return (
    <a className="z-button" href={item.download}>
      Descargar
    </a>
  );
}

export function Catalog({ onOpen }: { onOpen: (item: CatalogItem) => void }) {
  return (
    <div className="z-catalog" id="productos">
      {catalog.map((item) => (
        <section key={item.id} data-tone={item.tone} style={{ "--hilo": item.thread } as CSSProperties} aria-labelledby={`producto-${item.id}`}>
          <div className="z-item">
          <div className="z-item-box" data-thread={item.thread}>
            <Image src={item.box} alt={`Caja de ${item.name}`} width={672} height={900} loading="eager" />
          </div>
          <div className="z-item-text">
            <h2 id={`producto-${item.id}`}>{item.name}</h2>
            <p>{item.summary}</p>
            <div className="z-actions">
              <DownloadButton item={item} />
              <button type="button" className="z-link" onClick={() => onOpen(item)}>
                {item.video ? "Ver detalles y video" : "Ver detalles"}
              </button>
            </div>
            <p className="z-note">
              {!item.download ? "Será gratis cuando salga" : item.discord ? "Gratis para miembros de nuestro Discord" : "Gratis, sin cuenta"}
              {item.version ? `. Versión ${item.version}` : ""}
            </p>
          </div>
          </div>
          {demos[item.id] && (
            <div className="z-try">
              <div className="z-try-panel">
                <h3>{demos[item.id]?.title}</h3>
                {demos[item.id]?.element}
              </div>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
