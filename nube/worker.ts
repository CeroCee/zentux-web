// La entrada del Worker: la música va directa a R2 y todo lo demás sigue siendo la web de siempre.
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { musica, type NubeEnv } from "./musica";
import { descargar, type DescargasEnv } from "./descargas";
import { reportes, verCompartida } from "./paginas";
// @ts-ignore: lo crea `npm run cf:build`.
import web from "../.open-next/worker.js";
// @ts-ignore: lo crea `npm run cf:build`.
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "../.open-next/worker.js";

const entrada = {
  async fetch(request: Request, env: NubeEnv & DescargasEnv, ctx: unknown): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/app/musica" || pathname.startsWith("/api/app/musica/")) return musica(request, env);
    try {
      if (pathname.startsWith("/d/")) return await descargar(request, pathname, env);
      if (pathname.startsWith("/m/")) return await verCompartida(request, env, pathname.slice(3).split("/").filter(Boolean));
      if (pathname === "/reportes") return await reportes(request, env);
    } catch (error) {
      if (error instanceof SyntaxError) return Response.json({ error: "datos" }, { status: 400 });
      console.error(JSON.stringify({ at: pathname.slice(0, 40), message: String(error).slice(0, 300) }));
      return Response.json({ error: "error" }, { status: 502 });
    }
    return web.fetch(request, env, ctx);
  },
};

export default entrada;
