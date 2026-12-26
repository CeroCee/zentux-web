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
  out.push(await ask({ audio: await file("a.wav") }));
  out.push(await ask({ audio: await file("b.wav") }));
  out.push(await ask({ texto: "Zentux, ¿qué me recomiendas hacer en esta situación?", imagen: await file("juego.jpg") }));
  out.push(await ask({ audio: await file("c.wav"), historia: [{ de: "persona", texto: "el autoclicker me molesta" }, { de: "ia", texto: "¿Quieres que lo apague?" }] }));
  out.push(await ask({ audio: await file("d.wav"), idioma: "en" }));
  out.push(await ask({ audio: await file("e.wav"), idioma: "pt" }));
  out.push(await ask({ audio: "A".repeat(3000) }));
  return NextResponse.json(out);
}
