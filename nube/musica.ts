// La nube de música: cada persona guarda la suya y solo ella la puede oír.
// Va fuera de Next para que las canciones pasen de largo hacia R2, sin ocupar la memoria del Worker.
import { createHash } from "node:crypto";
import { clientSecret, open, type User } from "@/lib/acceso";
import { sigueEnDiscord, type PlusEnv } from "@/lib/plus";
import { capacity, readRecord, reserve } from "./cuota";
import { cerrarTodas, compartir } from "./compartir";

type Objeto = { key: string; size: number; etag: string };
type ObjetoConCuerpo = Objeto & { body: ReadableStream; text(): Promise<string>; httpEtag: string };
type Condicion = { etagMatches?: string; etagDoesNotMatch?: string };
export type Deposito = {
  get(key: string): Promise<ObjetoConCuerpo | null>;
  head(key: string): Promise<Objeto | null>;
  put(key: string, value: ReadableStream | string, options?: { sha256?: string; httpMetadata?: { contentType: string }; onlyIf?: Condicion }): Promise<Objeto | null>;
  delete(keys: string | string[]): Promise<void>;
  list(options: { prefix: string; cursor?: string; limit?: number }): Promise<{ objects: Objeto[]; truncated: boolean; cursor?: string }>;
};
export type NubeEnv = PlusEnv & {
  MUSICA?: Deposito;
  NUBE?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const MB = 1024 * 1024;
/** Una petición a Cloudflare no puede pasar de 100 MB. */
const mayorCancion = 90 * MB;
const mayorPortada = 2 * MB;
const mayorLista = 2 * MB;
export const tipos: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", flac: "audio/flac", ogg: "audio/ogg", opus: "audio/ogg", wma: "audio/x-ms-wma", png: "image/png",
};

export const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
export const esHuella = (value: string) => /^[0-9a-f]{64}$/.test(value);

/** La carpeta no dice de quién es. */
export const carpeta = (id: string) => createHash("sha256").update(`${clientSecret()}|musica|${id}`).digest("base64url").slice(0, 32);

export async function ocupado(deposito: Deposito, prefix: string) {
  let total = 0;
  let cursor: string | undefined;
  do {
    const page = await deposito.list({ prefix, cursor, limit: 1000 });
    for (const item of page.objects) total += item.size;
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return total;
}

/**
 * GET    /api/app/musica                   la lista guardada, lo ocupado y si se puede subir
 * PUT    /api/app/musica                   guarda la lista (con if-match, para no pisar lo de otro PC)
 * DELETE /api/app/musica                   lo borra todo
 * /api/app/musica/c...                      lo compartido (compartir.ts)
 * GET | PUT | DELETE /api/app/musica/<sha256>.<tipo>   un archivo
 */
export async function musica(request: Request, env: NubeEnv): Promise<Response> {
  const session = open<{ user: User }>("sesion", request.headers.get("x-zentux-sesion"));
  if (!session) return reply({ error: "sesion" }, 401);
  const { MUSICA: deposito } = env;
  if (!deposito) return reply({ error: "cerrada" }, 503);
  const id = session.user.id;
  if (env.NUBE && !(await env.NUBE.limit({ key: id })).success) return reply({ error: "ritmo" }, 429);

  const raiz = carpeta(id);
  const lista = `${raiz}/lista.json`;
  const nombre = new URL(request.url).pathname.slice("/api/app/musica".length).replace(/^\//, "");

  try {
    if (nombre === "c" || nombre.startsWith("c/")) return await compartir(request, env, deposito, session.user, nombre.split("/").slice(1));
    if (!nombre) {
      if (request.method === "GET") {
        const [guardada, usado, billing] = await Promise.all([deposito.get(lista), ocupado(deposito, `${raiz}/a/`), readRecord(deposito, raiz)]);
        return reply({ error: null, lista: guardada ? JSON.parse(await guardada.text()) : null, version: guardada?.etag ?? "", usado, espacio: capacity(billing.record), puedeSubir: true });
      }
      if (request.method === "PUT") {
        const largo = Number(request.headers.get("content-length") ?? 0);
        if (!largo || largo > mayorLista) return reply({ error: "datos" }, 413);
        const texto = await request.text();
        const datos = JSON.parse(texto) as { canciones?: unknown; playlists?: unknown };
        if (!Array.isArray(datos?.canciones) || !Array.isArray(datos.playlists)) return reply({ error: "datos" }, 400);
        const version = request.headers.get("if-match") ?? "";
        const hecho = await deposito.put(lista, texto, { httpMetadata: { contentType: "application/json" }, onlyIf: version ? { etagMatches: version } : { etagDoesNotMatch: "*" } });
        // Otro PC guardó antes: la app vuelve a leer y junta las dos.
        return hecho ? reply({ error: null, version: hecho.etag }) : reply({ error: "version" }, 412);
      }
      if (request.method === "DELETE") {
        await cerrarTodas(deposito, raiz);
        for (;;) {
          const page = await deposito.list({ prefix: `${raiz}/`, limit: 1000 });
          if (page.objects.length) await deposito.delete(page.objects.map((item) => item.key));
          if (!page.truncated) return reply({ error: null });
        }
      }
      return reply({ error: "metodo" }, 405);
    }

    const [huella, tipo = ""] = nombre.split(".");
    if (!esHuella(huella) || !tipos[tipo] || nombre !== `${huella}.${tipo}`) return reply({ error: "datos" }, 400);
    const key = `${raiz}/a/${nombre}`;

    if (request.method === "GET") {
      const archivo = await deposito.get(key);
      if (!archivo) return reply({ error: "falta" }, 404);
      return new Response(archivo.body, { headers: { "content-type": tipos[tipo], "content-length": String(archivo.size), "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
    }

    if (request.method === "DELETE") {
      await deposito.delete(key);
      return reply({ error: null });
    }

    if (request.method === "PUT") {
      const largo = Number(request.headers.get("content-length") ?? 0);
      if (!largo || !request.body) return reply({ error: "datos" }, 411);
      if (largo > (tipo === "png" ? mayorPortada : mayorCancion)) return reply({ error: "grande" }, 413);
      if ((await sigueEnDiscord(env, id)) === false) return reply({ error: "sesion" }, 403);
      if (await deposito.head(key)) return reply({ error: null, estaba: true });
      const reservation = await reserve(deposito, raiz, largo);
      try {
        const [{ record }, used] = await Promise.all([
          readRecord(deposito, raiz),
          ocupado(deposito, `${raiz}/a/`),
        ]);
        if (used + reservation.reserved > capacity(record)) return reply({ error: "llena" }, 507);
        await deposito.put(key, request.body, { sha256: huella, httpMetadata: { contentType: tipos[tipo] } });
      } finally {
        await reservation.release();
      }
      return reply({ error: null });
    }
    return reply({ error: "metodo" }, 405);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (error instanceof SyntaxError) return reply({ error: "datos" }, 400);
    if (/checksum|sha-?256|digest|did not match/i.test(message)) return reply({ error: "huella" }, 422);
    console.error(JSON.stringify({ at: "musica", method: request.method, message: message.slice(0, 300) }));
    return reply({ error: "error" }, 502);
  }
}
