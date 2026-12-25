"use client";

import Image from "next/image";
import { catalog, type CatalogItem } from "@/lib/catalog";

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
        <section key={item.id} className="z-item" aria-labelledby={`producto-${item.id}`}>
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
              {item.free ? "Gratis, sin licencia" : item.download ? "Necesita una licencia activa" : "Se incluirá en la licencia"}
              {item.version ? `. Versión ${item.version}` : ""}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}
