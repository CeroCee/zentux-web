"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { DownloadButton } from "./DownloadButton";
import { demos } from "./demos";
import { useTexts } from "./idioma";

export function ProductDialog({ item, onClose }: { item: CatalogItem | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useTexts();

  useEffect(() => {
    if (item && !ref.current?.open) ref.current?.showModal();
  }, [item]);

  if (!item) return null;
  const demo = demos[item.id];

  return (
    <dialog
      ref={ref}
      className="z-dialog"
      style={{ "--hilo": item.thread } as CSSProperties}
      aria-labelledby="detalle-titulo"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
    >
      <div className="z-dialog-inner">
        <div className="z-dialog-media">
          {item.video ? (
            <video src={item.video} controls muted autoPlay loop playsInline aria-label={t.demoOf(item.name)} />
          ) : (
            <Image src={item.box} alt={t.boxOf(item.name)} width={672} height={900} />
          )}
        </div>
        <div>
          <h2 id="detalle-titulo">{item.name}</h2>
          <p>{t.catalog[item.id].summary}</p>
          <ul>
            {t.catalog[item.id].details.map((detail) => (
              <li key={detail} style={{ borderColor: item.thread }}>
                {detail}
              </li>
            ))}
          </ul>
          <div className="z-actions">
            <DownloadButton item={item} />
            <button type="button" className="z-link" onClick={() => ref.current?.close()}>
              {t.close}
            </button>
          </div>
        </div>
      </div>
      {demo && (
        <div className="z-try z-try-dialog">
          <div className="z-try-panel">
            <h3>{demo.title(t)}</h3>
            {demo.element}
          </div>
        </div>
      )}
    </dialog>
  );
}
