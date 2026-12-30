// Compartir playlists: quien la comparte confirma que la música es suya o que tiene permiso, y sigue mandando en ella.
// El audio no se copia: sale de su nube, así que al dejar de compartir (o al quitarla por un reporte) deja de oírse en todas partes.
import { createHash, randomInt } from "node:crypto";
import { clientSecret, type User } from "@/lib/acceso";
import { planEfectivo } from "@/lib/plus";
import { carpeta, esHuella, reply, tipos, type NubeEnv } from "./musica";

type Cancion = { h: string; t: string; n: string; p?: string | null };
export type Modo = "audio" | "lista";
export type Compartida = {
  codigo: string; de: string; id: string; creador: string; nombre: string; modo: Modo; canciones: Cancion[];
  /** Cuándo dijo que la música es suya o que tiene permiso. */
  confirmo: string; creada: string; cambio: string; quitada?: string;
};
export type Reporte = { codigo: string; motivo: string; texto: string; contacto: string; cuando: string };
type Deposito = NonNullable<NubeEnv["MUSICA"]>;

const mayorCuenta = 50;
const mayorPlaylist = 500;
export const motivos = ["derechos", "ofensivo", "otro"] as const;
export const esCodigo = (value: string) => /^[a-z0-9]{1,16}-[a-z2-9]{5}$/.test(value);
const llave = (codigo: string) => `compartidas/${codigo}.json`;
const bloqueo = (de: string) => `bloqueos/${de}`;
const vetada = (h: string) => `vetadas/${h}`;
const json = { httpMetadata: { contentType: "application/json" } };
const corto = (value: unknown, largo: number) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, largo) : "");

export async function leer(deposito: Deposito, codigo: string): Promise<Compartida | null> {
  const guardada = esCodigo(codigo) ? await deposito.get(llave(codigo)) : null;
  return guardada ? (JSON.parse(await guardada.text()) as Compartida) : null;
}

/** "gym-7k2mq": se puede decir en un directo, y sin letras que se confundan. */
function nuevoCodigo(nombre: string) {
  const letras = "abcdefghjkmnpqrstuvwxyz23456789";
  const inicio = nombre.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16) || "musica";
  return `${inicio}-${Array.from({ length: 5 }, () => letras[randomInt(letras.length)]).join("")}`;
}

const publica = (c: Compartida) => ({ codigo: c.codigo, nombre: c.nombre, creador: c.creador, modo: c.modo, canciones: c.canciones, cambio: c.cambio });

/** Al borrar la nube entera se cierra también lo compartido. */
export async function cerrarTodas(deposito: Deposito, raiz: string) {
  const mias = await deposito.list({ prefix: `${raiz}/c/`, limit: 1000 });
  for (const item of mias.objects) await cerrar(deposito, item.key.slice(`${raiz}/c/`.length));
}

/** Una quitada por un reporte se queda apuntada: si no, bastaría con borrarla y volver a empezar. */
async function cerrar(deposito: Deposito, codigo: string) {
  const c = await leer(deposito, codigo);
  if (c && !c.quitada) await deposito.delete([llave(codigo), `${c.de}/c/${codigo}`]);
}

/**
 * GET    /c                        las mías
 * POST   /c                        compartir una {nombre, modo, canciones: [huella], confirmo: true}
 * GET    /c/<codigo>               ver una
 * PUT    /c/<codigo>               actualizar la mía
 * DELETE /c/<codigo>               dejar de compartirla
 * GET    /c/<codigo>/<huella>.<t>  una canción o portada suya
 * POST   /c/<codigo>/reportar      {motivo, texto, contacto}
 */
export async function compartir(request: Request, env: NubeEnv, deposito: Deposito, user: User, partes: string[]): Promise<Response> {
  const raiz = carpeta(user.id);
  const [codigo = "", archivo = "", sobra] = partes;
  if (sobra !== undefined) return reply({ error: "datos" }, 400);

  if (!codigo) {
    if (request.method === "GET") {
      const mias = await deposito.list({ prefix: `${raiz}/c/`, limit: 1000 });
      const todas = await Promise.all(mias.objects.slice(0, mayorCuenta).map((item) => leer(deposito, item.key.slice(`${raiz}/c/`.length))));
      return reply({ error: null, bloqueada: Boolean(await deposito.head(bloqueo(raiz))), compartidas: todas.flatMap((c) => (c ? [{ codigo: c.codigo, nombre: c.nombre, modo: c.modo, canciones: c.canciones.length, quitada: Boolean(c.quitada) }] : [])) });
    }
    if (request.method !== "POST") return reply({ error: "metodo" }, 405);
    return guardar(request, env, deposito, user, raiz, null);
  }

  const c = await leer(deposito, codigo);
  if (!c) return reply({ error: "falta" }, 404);
  const esMia = c.de === raiz;

  if (!archivo) {
    if (request.method === "GET") {
      if (c.quitada) return reply({ error: "quitada" }, 410);
      return reply({ error: null, mia: esMia, puedeOir: esMia || (await planEfectivo(env, user.id)).active, ...publica(c) });
    }
    if (!esMia) return reply({ error: "falta" }, 404);
    if (c.quitada) return reply({ error: "quitada" }, 410);
    if (request.method === "PUT") return guardar(request, env, deposito, user, raiz, c);
    if (request.method === "DELETE") {
      await cerrar(deposito, codigo);
      return reply({ error: null });
    }
    return reply({ error: "metodo" }, 405);
  }

  if (archivo === "reportar") return request.method === "POST" ? reportar(request, env, deposito, c, user.id) : reply({ error: "metodo" }, 405);

  if (request.method !== "GET") return reply({ error: "metodo" }, 405);
  if (c.quitada) return reply({ error: "quitada" }, 410);
  const [huella, tipo = ""] = archivo.split(".");
  if (!esHuella(huella) || !tipos[tipo] || archivo !== `${huella}.${tipo}`) return reply({ error: "datos" }, 400);
  if (tipo === "png") return portada(deposito, c, huella);
  if (c.modo !== "audio" || !c.canciones.some((item) => item.h === huella && item.t === tipo)) return reply({ error: "falta" }, 404);
  if (!esMia && !(await planEfectivo(env, user.id)).active) return reply({ error: "plan" }, 402);
  const [cancion, veto] = await Promise.all([deposito.get(`${c.de}/a/${archivo}`), deposito.head(vetada(huella))]);
  if (!cancion || veto) return reply({ error: "falta" }, 404);
  return new Response(cancion.body, { headers: { "content-type": tipos[tipo], "content-length": String(cancion.size), "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}

export async function portada(deposito: Deposito, c: Compartida, huella: string) {
  const imagen = c.quitada || !c.canciones.some((item) => item.p === huella) ? null : await deposito.get(`${c.de}/a/${huella}.png`);
  return imagen
    ? new Response(imagen.body, { headers: { "content-type": "image/png", "content-length": String(imagen.size), "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } })
    : reply({ error: "falta" }, 404);
}

async function guardar(request: Request, env: NubeEnv, deposito: Deposito, user: User, raiz: string, antes: Compartida | null) {
  if (Number(request.headers.get("content-length") ?? 0) > 200_000) return reply({ error: "datos" }, 413);
  const body = (await request.json()) as { nombre?: unknown; modo?: unknown; canciones?: unknown; confirmo?: unknown };
  const nombre = corto(body?.nombre, 60);
  if (!nombre || !Array.isArray(body.canciones) || body.canciones.length > mayorPlaylist) return reply({ error: "datos" }, 400);
  const modo = antes ? antes.modo : body.modo;
  if (modo !== "audio" && modo !== "lista") return reply({ error: "datos" }, 400);
  if (!antes && modo === "audio" && body.confirmo !== true) return reply({ error: "confirmar" }, 400);
  if (await deposito.head(bloqueo(raiz))) return reply({ error: "bloqueada" }, 403);
  if (!(await planEfectivo(env, user.id)).active) return reply({ error: "plan" }, 402);
  if (!antes && (await deposito.list({ prefix: `${raiz}/c/`, limit: mayorCuenta })).objects.length >= mayorCuenta) return reply({ error: "muchas" }, 409);

  // Solo lo que de verdad está en su nube, con el nombre que tiene allí.
  const guardada = await deposito.get(`${raiz}/lista.json`);
  const nube = new Map((guardada ? (JSON.parse(await guardada.text()) as { canciones: Cancion[] }).canciones : []).map((item) => [item.h, item]));
  const pedidas = [...new Set(body.canciones)].flatMap((h) => (typeof h === "string" && nube.has(h) ? [nube.get(h)!] : []));
  const vetos = modo === "audio" ? new Set((await todas(deposito, "vetadas/")).map((key) => key.slice("vetadas/".length))) : new Set<string>();
  const canciones = pedidas.filter((item) => esHuella(item.h) && !vetos.has(item.h)).map((item) => ({ h: item.h, t: corto(item.t, 5), n: corto(item.n, 160), p: item.p && esHuella(item.p) ? item.p : null }));
  if (!canciones.length && !antes) return reply({ error: pedidas.length ? "vetadas" : "vacia" }, 409);

  const ahora = new Date().toISOString();
  const c: Compartida = {
    codigo: antes?.codigo ?? nuevoCodigo(nombre), de: raiz, id: user.id, creador: corto(user.name, 40) || "Zentux", nombre, modo, canciones,
    confirmo: antes?.confirmo ?? (modo === "audio" ? ahora : ""), creada: antes?.creada ?? ahora, cambio: ahora,
  };
  if (!(await deposito.put(llave(c.codigo), JSON.stringify(c), antes ? json : { ...json, onlyIf: { etagDoesNotMatch: "*" } }))) return reply({ error: "error" }, 503);
  if (!antes) await deposito.put(`${raiz}/c/${c.codigo}`, "1");
  return reply({ error: null, ...publica(c), fuera: body.canciones.length - canciones.length });
}

async function todas(deposito: Deposito, prefix: string) {
  const keys: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await deposito.list({ prefix, cursor, limit: 1000 });
    keys.push(...page.objects.map((item) => item.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return keys;
}

// ---- Reportes

/** Uno por persona y playlist: repetirlo lo cambia, no lo suma. */
export async function reportar(request: Request, env: NubeEnv, deposito: Deposito, c: Compartida, quien: string) {
  if (Number(request.headers.get("content-length") ?? 0) > 8000) return reply({ error: "datos" }, 413);
  const body = (await request.json()) as { motivo?: unknown; texto?: unknown; contacto?: unknown };
  const motivo = motivos.find((item) => item === body?.motivo);
  if (!motivo) return reply({ error: "datos" }, 400);
  if (c.quitada) return reply({ error: null });
  const reporte: Reporte = { codigo: c.codigo, motivo, texto: corto(body.texto, 1000), contacto: corto(body.contacto, 120), cuando: new Date().toISOString() };
  const key = `reportes/${c.codigo}/${createHash("sha256").update(`${clientSecret()}|reporte|${quien}`).digest("base64url").slice(0, 24)}.json`;
  const esNuevo = !(await deposito.head(key));
  await deposito.put(key, JSON.stringify(reporte), json);
  if (esNuevo) await avisar(c, reporte);
  return reply({ error: null });
}

/** A un canal privado del Discord de Zentux. Si no está puesto o falla, el reporte sigue en /reportes. */
async function avisar(c: Compartida, reporte: Reporte) {
  const url = String(process.env.AVISOS_WEBHOOK || "");
  if (!url.startsWith("https://discord.com/api/webhooks/")) return;
  const limpio = (text: string) => text.replace(/([\\*_`~|>[\]()#@<])/g, "\\$1");
  const nombre = { derechos: "Dice que no tiene permiso para compartirla", ofensivo: "Contenido ofensivo", otro: "Otra cosa" }[reporte.motivo];
  await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [{ title: "Reporte de una playlist", color: 0xd3202a, url: "https://zentux.gg/reportes", description: `**${limpio(c.nombre)}** de ${limpio(c.creador)} (${c.codigo})\n${nombre}${reporte.texto ? `\n\n${limpio(reporte.texto.slice(0, 500))}` : ""}\n\n[Revisar y eliminar](https://zentux.gg/reportes)` }],
    }),
    signal: AbortSignal.timeout(4000),
  }).catch(() => {});
}

export async function pendientes(deposito: Deposito) {
  const keys = (await todas(deposito, "reportes/")).slice(0, 200);
  const reportes = await Promise.all(keys.map(async (key) => { const item = await deposito.get(key); return item ? (JSON.parse(await item.text()) as Reporte) : null; }));
  const juntos = new Map<string, Reporte[]>();
  for (const item of reportes) if (item) juntos.set(item.codigo, [...(juntos.get(item.codigo) ?? []), item]);
  const lista = await Promise.all([...juntos].map(async ([codigo, suyos]) => ({ c: await leer(deposito, codigo), codigo, reportes: suyos })));
  return lista.sort((a, b) => b.reportes.length - a.reportes.length);
}

/** Lo que decide el dueño: dejarla, eliminarla, o eliminarla y que esa cuenta no comparta más. */
export async function decidir(deposito: Deposito, codigo: string, accion: string) {
  const c = await leer(deposito, codigo);
  if (c && (accion === "eliminar" || accion === "bloquear")) {
    await deposito.put(llave(codigo), JSON.stringify({ ...c, quitada: new Date().toISOString() }), json);
    // Las mismas canciones no vuelven con otro nombre ni desde otra cuenta.
    if (c.modo === "audio") await Promise.all(c.canciones.map((item) => deposito.put(vetada(item.h), codigo)));
    if (accion === "bloquear") {
      await deposito.put(bloqueo(c.de), codigo);
      const otras = await deposito.list({ prefix: `${c.de}/c/`, limit: 1000 });
      for (const item of otras.objects) {
        const otra = await leer(deposito, item.key.slice(`${c.de}/c/`.length));
        if (otra && !otra.quitada) await deposito.put(llave(otra.codigo), JSON.stringify({ ...otra, quitada: new Date().toISOString() }), json);
      }
    }
  }
  const suyos = await todas(deposito, `reportes/${codigo}/`);
  if (suyos.length) await deposito.delete(suyos);
}
