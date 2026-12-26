import { createHash } from "node:crypto";
import { clientSecret } from "./acceso";

/** Dónde se apunta cuántas lleva alguien. Todas son de hoy menos las de prueba, que son para siempre. */
export function contador(user: string, kind: "voz" | "paso" | "gratis") {
  const day = kind === "gratis" ? "siempre" : new Date().toISOString().slice(0, 10);
  return `${kind}-${createHash("sha256").update(`${clientSecret()}|${kind}|${day}|${user}`).digest("base64url").slice(0, 24)}`;
}
