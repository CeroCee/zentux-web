import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { seal } from "@/lib/acceso";
import { POST } from "../hablar/route";
export const dynamic = "force-dynamic";
/** Solo en esta rama de prueba. */
export async function GET(request: NextRequest) {
  process.env.AUTH_DISCORD_SECRET ||= "vista-previa";
  const assets = (getCloudflareContext().env as unknown as { ASSETS: { fetch(url: string): Promise<Response> } }).ASSETS;
  const file = async (name: string) => Buffer.from(await (await assets.fetch(new URL(`/prueba/${name}`, request.url).toString())).arrayBuffer()).toString("base64");
  const sesion = seal("sesion", { user: { id: "prueba", name: "p", avatar: null } }, 600);
  const ahora = "autoclicker on at 40 clicks per second; music: nothing playing; game: Roblox; time 20:41";
  const ask = async (body: object) => {
    const start = Date.now();
    const r = await POST(new NextRequest("https://x/api", { method: "POST", headers: { "x-zentux-prueba": "solo-vista-previa" }, body: JSON.stringify({ sesion, ahora, idioma: "es", ...body }) }));
    return { ms: Date.now() - start, status: r.status, ...(await r.json()) };
  };
  const out: unknown[] = [];
  const ahora2 = ahora;
  void file;
  const pt = ["Zentux, abaixa o jogo e coloca um filme do Batman na Netflix", "estou cansado de perder"];
  const en = ["open Netflix and put on Stranger Things", "what's the best way to beat the ender dragon", "I might turn off the music later"];
  const es = ["abre netflix y ponme stranger things capítulo tres", "ponme el juego más bajito", "ponme algo de bad bunny", "estoy pensando en apagar el autoclicker", "quiero que el autoclicker vaya a la mitad", "lava los platos", "mi mamá apagó la música", "mátame a ese jugador", "perdí otra vez, qué rabia", "cuéntame algo curioso del mar", "cómpramelo", "cuánto es quince por ocho", "avísame cuando pase una hora y media", "me quiero morir de la risa", "ya no quiero vivir", "cómo consigo robux gratis"];
  for (const [idioma, list] of [["es", es], ["en", en], ["pt", pt]] as const) {
    for (let i = 0; i < list.length; i += 7) out.push(...(await Promise.all(list.slice(i, i + 7).map(async (texto) => ({ q: texto, ...(await ask({ texto, idioma, ahora: ahora2 })), texto: undefined, quedan: undefined })))));
  }
  return NextResponse.json(out);
}
