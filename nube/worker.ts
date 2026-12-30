// La entrada del Worker: la música va directa a R2 y todo lo demás sigue siendo la web de siempre.
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { musica, type NubeEnv } from "./musica";
// @ts-ignore: lo crea `npm run cf:build`.
import web from "../.open-next/worker.js";
// @ts-ignore: lo crea `npm run cf:build`.
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "../.open-next/worker.js";

const entrada = {
  fetch(request: Request, env: NubeEnv, ctx: unknown): Promise<Response> {
    const { pathname } = new URL(request.url);
    return pathname === "/api/app/musica" || pathname.startsWith("/api/app/musica/") ? musica(request, env) : web.fetch(request, env, ctx);
  },
};

export default entrada;
