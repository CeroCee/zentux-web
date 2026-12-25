"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Sample = { x: number; y: number; t: number };
const REPEATS = 3;

/** Un trazo de ejemplo, para quien no quiera o no pueda dibujar. */
function example(width: number, height: number): Sample[] {
  return Array.from({ length: 130 }, (_, i) => {
    const p = i / 129;
    return {
      x: width * (0.12 + 0.76 * p) + Math.sin(p * Math.PI * 6) * width * 0.055,
      y: height * 0.5 - Math.cos(p * Math.PI * 6) * height * 0.28,
      t: p * 1900,
    };
  });
}

const toPath = (samples: Sample[]) => samples.map((s, i) => `${i ? "L" : "M"}${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join(" ");

/** Macro de muestra: graba el trazo con sus tiempos y lo repite. */
export function MacroDemo() {
  const padRef = useRef<SVGSVGElement>(null);
  const samples = useRef<Sample[]>([]);
  const frame = useRef(0);
  const [phase, setPhase] = useState<"idle" | "recording" | "playing" | "done">("idle");
  const [ghost, setGhost] = useState("");
  const [trace, setTrace] = useState("");
  const [tip, setTip] = useState<{ x: number; y: number; a: number } | null>(null);
  const [round, setRound] = useState(0);

  const play = useCallback((recorded: Sample[]) => {
    cancelAnimationFrame(frame.current);
    const length = recorded[recorded.length - 1].t;
    const pause = 350;
    const start = performance.now();
    setGhost(toPath(recorded));
    setPhase("playing");
    const step = (now: number) => {
      const elapsed = now - start;
      const turn = Math.floor(elapsed / (length + pause));
      if (turn >= REPEATS) {
        setTrace(toPath(recorded));
        setPhase("done");
        return;
      }
      const at = elapsed - turn * (length + pause);
      let last = recorded.findIndex((s) => s.t > at);
      if (last === -1) last = recorded.length;
      const visible = recorded.slice(0, Math.max(1, last));
      const head = visible[visible.length - 1];
      const back = visible[Math.max(0, visible.length - 4)];
      setRound(turn + 1);
      setTrace(toPath(visible));
      setTip({ x: head.x, y: head.y, a: (Math.atan2(head.y - back.y, head.x - back.x) * 180) / Math.PI });
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  // Deja insinuado un trazo para que se entienda que ahí se dibuja.
  useEffect(() => {
    frame.current = requestAnimationFrame(() => {
      const box = padRef.current?.getBoundingClientRect();
      if (box) setGhost(toPath(example(box.width, box.height)));
    });
    return () => cancelAnimationFrame(frame.current);
  }, []);

  const position = (event: React.PointerEvent) => {
    const box = padRef.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const finish = () => {
    if (phase !== "recording") return;
    if (samples.current.length < 8) {
      setPhase("idle");
      setTrace("");
      return;
    }
    play(samples.current);
  };

  const status = {
    idle: "Dibuja en el recuadro y suelta",
    recording: "Grabando",
    playing: `Repitiendo ${round} de ${REPEATS}`,
    done: "Listo. Dibuja otra cosa cuando quieras",
  }[phase];

  return (
    <div className="z-demo">
      <svg
        ref={padRef}
        className="z-pad"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          cancelAnimationFrame(frame.current);
          event.currentTarget.setPointerCapture(event.pointerId);
          samples.current = [{ ...position(event), t: 0 }];
          padRef.current!.dataset.start = String(event.timeStamp);
          setGhost("");
          setTip(null);
          setTrace("");
          setPhase("recording");
        }}
        onPointerMove={(event) => {
          if (phase !== "recording") return;
          samples.current.push({ ...position(event), t: event.timeStamp - Number(padRef.current!.dataset.start) });
          setTrace(toPath(samples.current));
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        {phase !== "recording" && <path d={ghost} className="z-ghost" />}
        <path d={trace} className={phase === "recording" ? "z-trace is-recording" : "z-trace"} />
        {phase === "playing" && tip && (
          <g transform={`translate(${tip.x} ${tip.y}) rotate(${tip.a})`}>
            <path d="M-3 0 C 3 -4, 18 -4, 54 0 C 18 4, 3 4, -3 0 Z" fill="#e4e6ea" />
          </g>
        )}
      </svg>
      <div className="z-demo-controls">
        <p className="z-status" role="status">
          {status}
        </p>
        <button
          type="button"
          className="z-link"
          onClick={() => {
            const box = padRef.current!.getBoundingClientRect();
            samples.current = example(box.width, box.height);
            play(samples.current);
          }}
        >
          Ver un ejemplo
        </button>
      </div>
    </div>
  );
}
