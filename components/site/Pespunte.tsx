"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type Animo = "quieto" | "piensa" | "responde" | "falla";
type Paso = [dibujo: number, ms: number];

/** 20 dibujos, 5 por fila. Los ocho últimos miran alrededor, de arriba en el sentido del reloj. */
const hoja = "/pespunte-3.webp";
const reposo = 0;
const dormido = 1;
const mirando = 12;
const saluda: Paso[] = [[reposo, 350], [2, 130], [3, 240], [2, 170], [3, 240], [2, 170], [3, 280], [2, 130]];
const salta: Paso[] = [[10, 130], [11, 300], [10, 130]];
const falla: Paso[] = [[8, 900], [9, 2600], [8, 500]];

/** Para quien pide menos movimiento: una sola postura por estado. */
const fijo: Record<Animo, number> = { quieto: reposo, piensa: 5, responde: 6, falla: 9 };

/** Recibe en la portada de Preguntas y luego se sienta junto a su respuesta: saluda, sigue el ratón y lo que escribes, piensa, responde y se desanima. */
export function Pespunte({
  animo,
  escrito,
  caja,
  recibe = false,
}: {
  animo: Animo;
  escrito: string;
  caja: RefObject<HTMLFormElement | null>;
  recibe?: boolean;
}) {
  const cuerpo = useRef<HTMLButtonElement>(null);
  const antes = useRef<HTMLSpanElement>(null);
  const ahora = useRef<HTMLSpanElement>(null);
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
    if (Math.hypot(dx, dy) < r.width * 0.4) {
      meta.current = null;
      return;
    }
    const i = Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) / 45) % 8;
    const quieto = !meta.current;
    meta.current = { i, hasta: Date.now() + 2400 };
    if (quieto && !cola.current.length) despierta.current();
  });

  useEffect(() => {
    const abajo = antes.current;
    const arriba = ahora.current;
    if (!listo || !abajo || !arriba) return;
    const lugar = (dibujo: number) => `${(dibujo % 5) * 25}% ${(Math.floor(dibujo / 5) * 100) / 3}%`;
    let puesto = -1;
    let cambio: Animation | null = null;
    /** El dibujo nuevo aparece encima del anterior, para que no salte de golpe. */
    const pinta = (dibujo: number, suave = true) => {
      if (dibujo === puesto) return;
      cambio?.cancel();
      abajo.style.backgroundPosition = lugar(puesto < 0 ? dibujo : puesto);
      arriba.style.backgroundPosition = lugar(dibujo);
      puesto = dibujo;
      const termina = () => (abajo.style.backgroundPosition = lugar(dibujo));
      if (!suave) return termina();
      cambio = arriba.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90 });
      cambio.onfinish = termina;
    };
    const calma = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calma.matches) {
      despierta.current = () => pinta(fijo[estado.current], false);
      despierta.current();
      return;
    }

    let reloj = 0;
    let vuelta = 0;
    let viendo: number | null = null;
    cola.current = estado.current === "falla" ? [...falla] : recibe ? [...saluda] : [];

    const siguiente = (): Paso => {
      const paso = cola.current.shift();
      if (paso) {
        viendo = null;
        return paso;
      }
      vuelta += 1;
      if (estado.current === "piensa") return [4 + (vuelta % 2), 900];
      if (estado.current === "responde") return [6 + (vuelta % 2), 230];
      if (meta.current && Date.now() < meta.current.hasta) {
        // Gira la cabeza de a poco, por el lado más corto.
        const { i } = meta.current;
        if (viendo === null) viendo = i;
        else if (viendo !== i) viendo = (viendo + ((i - viendo + 8) % 8 <= 4 ? 1 : 7)) % 8;
        return [mirando + viendo, 95];
      }
      meta.current = null;
      viendo = null;
      if (vuelta % 2) return [reposo, 2600 + Math.random() * 2800];
      return [dormido, 170];
    };
    const corre = () => {
      window.clearTimeout(reloj);
      const paso = siguiente();
      pinta(paso[0]);
      reloj = window.setTimeout(corre, paso[1]);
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
  }, [listo, recibe]);

  useEffect(() => {
    if (estado.current === animo) return;
    estado.current = animo;
    cola.current = animo === "falla" ? [...falla] : [];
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
      className={recibe ? "z-pespunte z-pespunte-recibe" : "z-pespunte"}
      data-listo={listo || undefined}
      aria-label="Pespunte"
      onClick={() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || cola.current.length) return;
        cola.current = [...salta];
        despierta.current();
        cuerpo.current?.animate(
          [
            { transform: "none" },
            { transform: "scale(1.04, 0.95)", offset: 0.2 },
            { transform: "translateY(-16px)", offset: 0.5 },
            { transform: "scale(1.04, 0.95)", offset: 0.85 },
            { transform: "none" },
          ],
          { duration: 600, easing: "ease-in-out" },
        );
      }}
    >
      <span ref={antes} />
      <span ref={ahora} />
    </button>
  );
}
