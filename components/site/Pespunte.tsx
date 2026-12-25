"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type Animo = "quieto" | "piensa" | "responde" | "falla";
type Paso = [fila: number, columna: number, ms: number];

const hoja = "/pespunte.webp";
const saluda: Paso[] = [0, 1, 2, 1, 2, 1, 2, 3].map((c) => [1, c, c === 0 ? 260 : 170]);
const salta: Paso[] = [0, 1, 2, 3, 4].map((c) => [2, c, 105]);
const falla: Paso[] = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [3, c, c === 4 ? 2200 : 150]);
const responde: Paso[] = [1, 2, 4, 5].map((c) => [5, c, 190]);
const mirada = (i: number): Paso => [i < 8 ? 6 : 7, i % 8, 45];

/** Para quien pide menos movimiento: una sola postura por estado. */
const fijo: Record<Animo, Paso> = {
  quieto: [0, 0, 0],
  piensa: [4, 3, 0],
  responde: [5, 1, 0],
  falla: [3, 4, 0],
};

/** Vive encima de la caja: saluda, sigue el ratón y lo que escribes, piensa, responde y se desanima. */
export function Pespunte({ animo, escrito, caja }: { animo: Animo; escrito: string; caja: RefObject<HTMLFormElement | null> }) {
  const cuerpo = useRef<HTMLButtonElement>(null);
  const estado = useRef(animo);
  const cola = useRef<Paso[]>([]);
  const meta = useRef<{ i: number; hasta: number } | null>(null);
  const despierta = useRef<() => void>(() => {});
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const imagen = new Image();
    imagen.onload = () => setListo(true);
    imagen.src = hoja;
    return () => {
      imagen.onload = null;
    };
  }, []);

  /** Mira hacia un punto de la pantalla durante un par de segundos. */
  const mira = useRef((x: number, y: number) => {
    const r = cuerpo.current?.getBoundingClientRect();
    if (!r) return;
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height * 0.42);
    if (Math.hypot(dx, dy) < 46) {
      meta.current = null;
      return;
    }
    const i = Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) / 22.5) % 16;
    const quieto = !meta.current;
    meta.current = { i, hasta: Date.now() + 2400 };
    if (quieto && !cola.current.length) despierta.current();
  });

  useEffect(() => {
    const el = cuerpo.current;
    if (!listo || !el) return;
    const pinta = ([fila, columna]: Paso) => {
      el.style.backgroundPosition = `${(columna / 7) * 100}% ${(fila / 7) * 100}%`;
    };
    const calma = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calma.matches) {
      despierta.current = () => pinta(fijo[estado.current]);
      despierta.current();
      return;
    }

    let reloj = 0;
    let vuelta = 0;
    let viendo: number | null = null;
    cola.current = [...saluda];

    const siguiente = (): Paso => {
      const paso = cola.current.shift();
      if (paso) {
        viendo = null;
        return paso;
      }
      vuelta += 1;
      if (estado.current === "piensa") return [4, 2 + (vuelta % 3), 520];
      if (estado.current === "responde") return responde[vuelta % responde.length];
      if (meta.current && Date.now() < meta.current.hasta) {
        // Gira la cabeza de a poco, por el lado más corto.
        const { i } = meta.current;
        if (viendo === null) viendo = i;
        else if (viendo !== i) viendo = (viendo + ((i - viendo + 16) % 16 <= 8 ? 1 : 15)) % 16;
        return mirada(viendo);
      }
      meta.current = null;
      viendo = null;
      if (vuelta % 2) return [0, 0, 2600 + Math.random() * 2800];
      cola.current = [[0, 2, 130], [0, 3, 90]];
      return [0, 1, 80];
    };
    const corre = () => {
      window.clearTimeout(reloj);
      const paso = siguiente();
      pinta(paso);
      reloj = window.setTimeout(corre, paso[2]);
    };
    despierta.current = corre;
    corre();

    const alMover = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mira.current(event.clientX, event.clientY);
    };
    window.addEventListener("pointermove", alMover, { passive: true });
    return () => {
      window.clearTimeout(reloj);
      window.removeEventListener("pointermove", alMover);
      despierta.current = () => {};
    };
  }, [listo]);

  useEffect(() => {
    if (estado.current === animo) return;
    estado.current = animo;
    cola.current = animo === "falla" ? [...falla] : animo === "piensa" ? [[4, 0, 90], [4, 1, 130]] : [];
    despierta.current();
  }, [animo]);

  // Al escribir, mira por dónde vas.
  useEffect(() => {
    const r = escrito && caja.current?.querySelector("textarea")?.getBoundingClientRect();
    if (r) mira.current(r.left + 16 + Math.min(escrito.length * 9, r.width - 24), r.top + r.height / 2);
  }, [escrito, caja]);

  return (
    <button
      ref={cuerpo}
      type="button"
      className="z-pespunte"
      data-listo={listo || undefined}
      aria-label="Pespunte"
      onClick={() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || cola.current.length) return;
        cola.current = [...salta];
        despierta.current();
      }}
    />
  );
}
