"use client";

import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number; color: string };
type Shape = { width: number; height: number; d: string; points: Point[] };

/**
 * El hilo del carrete de Zentux. Recorre los elementos con [data-thread] que hay dentro de su
 * contenedor, pasa por detrás de cada uno y toma su color. La aguja avanza con el scroll.
 */
export function Thread() {
  const svgRef = useRef<SVGSVGElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);

  // Mide dónde está cada producto y dibuja la curva.
  useEffect(() => {
    const host = svgRef.current?.parentElement;
    if (!host) return;

    const measure = () => {
      const points = [...host.querySelectorAll<HTMLElement>("[data-thread]")].map((element) => {
        let x = Number(element.dataset.threadX ?? 0.5) * element.offsetWidth;
        let y = Number(element.dataset.threadY ?? 0.5) * element.offsetHeight;
        for (let node: HTMLElement | null = element; node && node !== host; node = node.offsetParent as HTMLElement | null) {
          x += node.offsetLeft;
          y += node.offsetTop;
        }
        return { x, y, color: element.dataset.thread ?? "#d3202a" };
      });
      if (points.length < 2) return;

      let d = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i += 1) {
        const from = points[i - 1];
        const to = points[i];
        const pull = (to.y - from.y) * 0.55;
        d += ` C ${from.x} ${from.y + pull}, ${to.x} ${to.y - pull}, ${to.x} ${to.y}`;
      }
      setShape({ width: host.offsetWidth, height: host.offsetHeight, d, points });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  // Avanza con el scroll; con movimiento reducido se muestra entero.
  useEffect(() => {
    const svg = svgRef.current;
    const path = maskRef.current;
    const needle = needleRef.current;
    if (!shape || !svg || !path || !needle) return;

    const total = path.getTotalLength();
    path.style.strokeDasharray = `${total}`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.style.strokeDashoffset = "0";
      const end = path.getPointAtLength(total);
      needle.setAttribute("transform", `translate(${end.x} ${end.y}) rotate(90)`);
      return;
    }

    const hang = 210;
    const steps = 240;
    const table = Array.from({ length: steps + 1 }, (_, i) => path.getPointAtLength((total * i) / steps).y);
    let frame = 0;
    const draw = () => {
      frame = 0;
      const target = window.innerHeight * 0.72 - svg.getBoundingClientRect().top;
      let index = table.findIndex((y) => y > target);
      if (index === -1) index = steps;
      const from = table[Math.max(0, index - 1)];
      const part = index === 0 ? 0 : Math.min(1, Math.max(0, (target - from) / (table[index] - from || 1)));
      // Siempre cuelga un trozo del primer elemento, para que se vea de dónde sale el hilo.
      const length = Math.max(Math.min(hang, total), index === 0 ? 0 : (total * (index - 1 + part)) / steps);
      const tip = path.getPointAtLength(length);
      const back = path.getPointAtLength(Math.max(0, length - 6));
      const angle = (Math.atan2(tip.y - back.y, tip.x - back.x) * 180) / Math.PI;
      path.style.strokeDashoffset = `${total - length}`;
      needle.setAttribute("transform", `translate(${tip.x} ${tip.y}) rotate(${angle})`);
    };
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [shape]);

  const first = shape?.points[0];
  const last = shape?.points[shape.points.length - 1];

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="z-thread"
      width={shape?.width ?? 0}
      height={shape?.height ?? 0}
      viewBox={`0 0 ${shape?.width ?? 1} ${shape?.height ?? 1}`}
    >
      {shape && first && last && (
        <>
          <defs>
            <linearGradient id="hilo-color" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={first.y} y2={last.y}>
              {shape.points.map((point, i) => (
                <stop key={i} offset={(point.y - first.y) / (last.y - first.y)} stopColor={point.color} />
              ))}
            </linearGradient>
            <mask id="hilo-avance" maskUnits="userSpaceOnUse" x="0" y="0" width={shape.width} height={shape.height}>
              <path ref={maskRef} d={shape.d} fill="none" stroke="#fff" strokeWidth="12" />
            </mask>
          </defs>
          <g mask="url(#hilo-avance)" fill="none">
            <path d={shape.d} stroke="url(#hilo-color)" strokeWidth="5" />
            <path d={shape.d} stroke="#000" strokeOpacity=".28" strokeWidth="5" strokeDasharray="1.5 4" />
          </g>
          <g ref={needleRef}>
            <path d="M-4 0 C 4 -4.5, 22 -4.5, 70 0 C 22 4.5, 4 4.5, -4 0 Z" fill="#c9ccd1" />
            <path d="M3 0 H20" stroke="#1b1b1e" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </>
      )}
    </svg>
  );
}
