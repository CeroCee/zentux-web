"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { catalog, type CatalogItem } from "@/lib/catalog";
import { useTexts } from "./idioma";

type Line = { width: number; height: number; d: string; end: { x: number; y: number; angle: number }; stops: { at: number; color: string }[]; vertical: boolean };

/** Los cinco programas a la vista, unidos por el hilo que sale del carrete. */
export function Shelf({ onOpen }: { onOpen: (item: CatalogItem) => void }) {
  const t = useTexts();
  const hostRef = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState<Line | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => {
      const base = host.getBoundingClientRect();
      const points = [...host.querySelectorAll<HTMLElement>("[data-knot]")].map((element) => {
        const box = element.getBoundingClientRect();
        return { x: box.left - base.left + box.width / 2, y: box.top - base.top + box.height * 0.55, color: element.dataset.knot ?? "" };
      });
      if (points.length < 2) return;
      const first = points[0];
      const last = points[points.length - 1];
      const vertical = last.y - first.y > last.x - first.x;
      const end = vertical ? { x: last.x, y: last.y + 62, angle: 90 } : { x: last.x + 118, y: last.y + 16, angle: 12 };
      let d = `M ${first.x} ${first.y}`;
      points.slice(1).forEach((to, i) => {
        const from = points[i];
        const sway = i % 2 ? -26 : 26;
        d += vertical
          ? ` C ${from.x + sway} ${from.y + (to.y - from.y) / 3}, ${to.x + sway} ${to.y - (to.y - from.y) / 3}, ${to.x} ${to.y}`
          : ` C ${from.x + (to.x - from.x) / 3} ${from.y + sway * 1.6}, ${to.x - (to.x - from.x) / 3} ${to.y + sway * 1.6}, ${to.x} ${to.y}`;
      });
      d += ` L ${end.x} ${end.y}`;
      const span = (p: { x: number; y: number }) => (vertical ? (p.y - first.y) / (end.y - first.y) : (p.x - first.x) / (end.x - first.x));
      setLine({ width: base.width, height: base.height, d, end, vertical, stops: points.map((p) => ({ at: span(p), color: p.color })) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const tint = (tone: string | null) => {
    const root = document.documentElement.style;
    if (tone) root.setProperty("--fondo", tone);
    else root.removeProperty("--fondo");
  };
  useEffect(() => () => tint(null), []);

  return (
    <div className="z-shelf-row" ref={hostRef}>
      {line && (
        <svg className="z-thread" aria-hidden="true" width={line.width} height={line.height}>
          <defs>
            <linearGradient id="hilo-estante" gradientUnits="objectBoundingBox" x1="0" y1="0" x2={line.vertical ? 0 : 1} y2={line.vertical ? 1 : 0}>
              {line.stops.map((stop, i) => (
                <stop key={i} offset={stop.at} stopColor={stop.color} />
              ))}
            </linearGradient>
          </defs>
          <path d={line.d} fill="none" stroke="url(#hilo-estante)" strokeWidth="4" />
          <path d={line.d} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="4" strokeDasharray="1.5 4" />
          <g transform={`translate(${line.end.x} ${line.end.y}) rotate(${line.end.angle})`}>
            <path d="M-4 0 C 3 -4, 16 -4, 46 0 C 16 4, 3 4, -4 0 Z" fill="#c9ccd1" />
          </g>
        </svg>
      )}
      <Image className="z-shelf-spool" data-knot="#c4161c" src="/carrete.webp" alt="" width={716} height={858} priority />
      <ul>
        {catalog.map((item) => (
          <li key={item.id} onPointerEnter={(event) => event.pointerType === "mouse" && tint(item.tone)} onPointerLeave={() => tint(null)}>
            <button type="button" className="z-shelf-open" onClick={() => onOpen(item)}>
              <Image data-knot={item.thread} src={item.box} alt="" width={672} height={900} priority />
              <span>
                <strong>{item.name.replace("Zentux ", "")}</strong>
                <span>{t.catalog[item.id].short}</span>
              </span>
            </button>
            {item.download ? (
              <a className="z-mini" href={item.download} aria-label={`${t.download} ${item.name}`}>
                {t.download}
              </a>
            ) : (
              <span className="z-mini z-mini-off">{t.soon}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
