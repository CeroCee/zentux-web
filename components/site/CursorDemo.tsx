"use client";

import { useState } from "react";
import { useTexts } from "./idioma";

const green = "%23a6dd4a";
const dark = "%2310160a";
const cursors = [
  { id: "aguja", spot: "4 4", svg: `<path d='M4 4 L36 30 L30 36 Z' fill='${green}' stroke='${dark}' stroke-width='2' stroke-linejoin='round'/><path d='M27 27l6 6' stroke='${dark}' stroke-width='2.5' stroke-linecap='round'/>` },
  { id: "mira", spot: "20 20", svg: `<g fill='none' stroke='${dark}' stroke-width='6' stroke-linecap='round'><circle cx='20' cy='20' r='10'/><path d='M20 4v8M20 28v8M4 20h8M28 20h8'/></g><g fill='none' stroke='${green}' stroke-width='3' stroke-linecap='round'><circle cx='20' cy='20' r='10'/><path d='M20 4v8M20 28v8M4 20h8M28 20h8'/></g>` },
  { id: "boton", spot: "20 20", svg: `<circle cx='20' cy='20' r='15' fill='${green}' stroke='${dark}' stroke-width='2'/><circle cx='20' cy='20' r='10.5' fill='none' stroke='${dark}' stroke-width='1.5' opacity='.5'/><g fill='${dark}'><circle cx='16' cy='16' r='2'/><circle cx='24' cy='16' r='2'/><circle cx='16' cy='24' r='2'/><circle cx='24' cy='24' r='2'/></g>` },
  { id: "flecha", spot: "6 4", svg: `<path d='M6 4 L6 32 L14 25 L19 36 L24 34 L19 23 L30 22 Z' fill='${green}' stroke='${dark}' stroke-width='2' stroke-linejoin='round'/>` },
];
const uri = (svg: string) => `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>${svg}</svg>")`;

/** Cursores de muestra: el elegido se usa dentro del recuadro. */
export function CursorDemo() {
  const t = useTexts().cursor;
  const [selected, setSelected] = useState(cursors[0].id);
  const cursor = cursors.find((item) => item.id === selected) ?? cursors[0];

  return (
    <div className="z-demo z-cursor-demo" style={{ cursor: `${uri(cursor.svg)} ${cursor.spot}, auto` }}>
      <fieldset>
        <legend className="sr-only">{t.legend}</legend>
        <div>
          {cursors.map((item) => (
            <label key={item.id}>
              <input type="radio" name="cursor" checked={item.id === selected} onChange={() => setSelected(item.id)} />
              <span aria-hidden="true" style={{ backgroundImage: uri(item.svg) }} />
              {t.names[item.id]}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
