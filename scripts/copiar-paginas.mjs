// Copia las páginas ya generadas a los archivos estáticos de Cloudflare.
// Así abrir la web no gasta procesador ni visitas del plan gratis; el Worker solo atiende /api.
import { cp, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const from = ".next/server/app";
const to = ".open-next/assets";
const skip = new Set(["_not-found.html", "_global-error.html", "free.html"]);

for (const file of await readdir(from, { recursive: true })) {
  if (!file.endsWith(".html") || skip.has(file)) continue;
  await mkdir(path.dirname(path.join(to, file)), { recursive: true });
  await cp(path.join(from, file), path.join(to, file));
  console.log("Página estática:", file);
}
