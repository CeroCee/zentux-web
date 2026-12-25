"use client";

import { useEffect, useRef, useState } from "react";
import { useTexts } from "./idioma";

// Trazos de la palabra ZENTUX en una cuadrícula de 60 x 100 por letra.
const letters: [number, number][][][] = [
  [[[0, 0], [60, 0], [0, 100], [60, 100]]],
  [[[60, 0], [0, 0], [0, 100], [60, 100]], [[0, 50], [46, 50]]],
  [[[0, 100], [0, 0], [60, 100], [60, 0]]],
  [[[-4, 0], [64, 0]], [[30, 0], [30, 100]]],
  [[[0, 0], [0, 76], [9, 93], [30, 100], [51, 93], [60, 76], [60, 0]]],
  [[[0, 0], [60, 100]], [[60, 0], [0, 100]]],
];

type Stitch = { x1: number; y1: number; x2: number; y2: number };

function buildStitches(): Stitch[] {
  const stitches: Stitch[] = [];
  const step = 8.4;
  letters.forEach((strokes, letter) => {
    const offset = letter * 92 + 12;
    for (const stroke of strokes) {
      for (let i = 1; i < stroke.length; i += 1) {
        const [ax, ay] = stroke[i - 1];
        const [bx, by] = stroke[i];
        const length = Math.hypot(bx - ax, by - ay);
        const count = Math.max(1, Math.round(length / step));
        for (let n = 0; n < count; n += 1) {
          const at = (t: number): [number, number] => [ax + (bx - ax) * t + offset, ay + (by - ay) * t + 12];
          const [x1, y1] = at((n + 0.14) / count);
          const [x2, y2] = at((n + 0.86) / count);
          stitches.push({ x1, y1, x2, y2 });
        }
      }
    }
  });
  return stitches;
}

const stitches = buildStitches();

/** Autoclicker de muestra: cada clic da una puntada hasta bordar el nombre. */
export function ClickDemo() {
  const t = useTexts().click;
  const [mode, setMode] = useState<"hold" | "toggle">("hold");
  const [speed, setSpeed] = useState(16);
  const [running, setRunning] = useState(false);
  const [clicks, setClicks] = useState(0);
  const speedRef = useRef(speed);
  const done = clicks >= stitches.length;

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    let pending = 1;
    const tick = (now: number) => {
      pending += (Math.min(now - last, 100) / 1000) * speedRef.current;
      last = now;
      const whole = Math.floor(pending);
      if (whole > 0) {
        pending -= whole;
        setClicks((count) => Math.min(stitches.length, count + whole));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const active = running && !done;

  const press = () => {
    if (done) {
      setClicks(0);
      setRunning(mode === "hold");
      return;
    }
    setRunning(mode === "hold" ? true : (value) => !value);
  };
  const release = () => {
    if (mode === "hold") setRunning(false);
  };

  const label = done ? t.restart : mode === "hold" ? t.hold : active ? t.stop : t.once;

  return (
    <div className="z-demo">
      <svg className="z-embroidery" viewBox="0 0 548 124" role="img" aria-label={t.stitches(clicks, stitches.length)}>
        {stitches.map((stitch, i) => (
          <line key={i} {...stitch} className={i < clicks ? "is-sewn" : undefined} />
        ))}
      </svg>
      <div className="z-demo-controls">
        <button
          type="button"
          className={active ? "z-press is-down" : "z-press"}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(event) => {
            if ((event.key === " " || event.key === "Enter") && !event.repeat) {
              event.preventDefault();
              press();
            }
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") release();
          }}
          onBlur={release}
          onContextMenu={(event) => event.preventDefault()}
        >
          {label}
        </button>
        <fieldset className="z-segment">
          <legend className="sr-only">{t.mode}</legend>
          {(["hold", "toggle"] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="modo"
                checked={mode === value}
                onChange={() => {
                  setMode(value);
                  setRunning(false);
                }}
              />
              <span>{value === "hold" ? t.holdMode : t.toggleMode}</span>
            </label>
          ))}
        </fieldset>
        <label className="z-range">
          <span>{t.speed(speed)}</span>
          <input type="range" min={4} max={40} value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
        </label>
        <output className="z-count">{t.count(clicks)}</output>
      </div>
    </div>
  );
}
