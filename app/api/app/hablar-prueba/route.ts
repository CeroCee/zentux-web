import { NextRequest, NextResponse } from "next/server";
import { seal } from "@/lib/acceso";
import { POST } from "../hablar/route";
export const dynamic = "force-dynamic";
const AHORA = 'autoclicker on at 40 clicks per second; music: Lofi Girl by Lofi on Spotify; game: unknown; now: Friday 2026-12-25 21:55; open programs: RobloxPlayerBeta, chrome, Discord, Spotify; about the person: le gusta el terror';
const ES = ["Zentux, bájale el volumen al Roblox","Zentux, abre Roblox","cierra el Roblox","minimízalo","Zentux abre Netflix y pone una serie","pon la que tú quieras en Netflix","abre Netflix y pon el capítulo tres de Dark","Zentux, pon Netflix","recuérdame llamar a mi mamá a las seis","apaga la música en media hora","apaga la compu en una hora","qué clima hace","cuánto son cien dólares en pesos mexicanos","añade leche y huevos a la lista del súper","anota que le debo veinte dólares a Juan","escribe que llego en diez minutos","cuando diga modo tarea, silencia Discord y pon música tranquila","cierra todo menos el juego","pon Discord y Chrome lado a lado","abre Word","abre la carpeta de descargas","sube el brillo","pon el modo oscuro","graba los últimos segundos","sáltate la intro","abre una pestaña nueva y busca recetas de pollo","mándale un mensaje a Juan que diga hola","cómprame robux","estoy pensando en cerrar Discord","por qué va tan lenta mi compu","buenos días","ponme los audífonos","tradúceme al inglés tengo hambre y escríbelo","quítame el Discord de en medio","abre el correo","qué puedes hacer","avísame todos los días a las nueve que tome agua","se me trabó Chrome, ciérralo a la fuerza","quiero ver videos de gatos","me aburro"];
const EN = ["turn down the volume on Roblox","close Roblox and open Spotify","open Netflix and play Dark","remind me tomorrow at 8 to study","what's the weather in Miami","shut down my computer in ten minutes"];
const PT = ["abaixa o volume do Roblox","abre o Roblox","me lembra de estudar amanhã às oito","como está o tempo"];
const NET = ["Hyperlink: Inicio","Hyperlink: Series","Hyperlink: Mi lista","Button: Notificaciones","Hyperlink: Darkness","Hyperlink: Dark","Hyperlink: Darkman","Hyperlink: Stranger Things"];
const NET2 = ["Button: Cerrar","Hyperlink: Reanudar","Button: Agregar a Mi lista","Button: Me gusta","Button: Temporada 1","ListItem: 1 Secretos 51 min","ListItem: 2 Mentiras 44 min","ListItem: 3 Pasado y presente 45 min","ListItem: 4 Vidas dobles 47 min"];
const WHO = ["Hyperlink: Niños","Hyperlink: Galat","Hyperlink: Administrar perfiles"];
const YT = ["Button: Guía","Hyperlink: Patrocinado: Juega gratis ahora","Hyperlink: 10 trucos de Minecraft que no sabías 12 minutos","Hyperlink: Minecraft pero todo es lava 25 minutos","Button: Filtros"];
export async function GET(request: NextRequest) {
  process.env.AUTH_DISCORD_SECRET ||= "vista-previa";
  const sesion = seal("sesion", { user: { id: "prueba", name: "p", avatar: null } }, 600);
  const ask = async (body: object) => {
    const start = Date.now();
    const r = await POST(new NextRequest("https://x/api", { method: "POST", headers: { "x-zentux-prueba": "solo-vista-previa", "cf-iplatitude": request.headers.get("cf-iplatitude") ?? "", "cf-iplongitude": request.headers.get("cf-iplongitude") ?? "" }, body: JSON.stringify({ sesion, ahora: AHORA, idioma: "es", ...body }) }));
    const j = await r.json();
    return { ms: Date.now() - start, j };
  };
  const out: string[] = [];
  const show = (q: string, { ms, j }: { ms: number; j: { decir?: string; acciones?: unknown[]; mirar?: boolean; error?: string } }) => `${q} => ${j.error ?? j.decir} ${j.acciones?.length ? JSON.stringify(j.acciones).replace(/"(n)":0,|"[tq]":"",?/g, "") : ""}${j.mirar ? " MIRAR" : ""} (${ms})`;
  const part = request.nextUrl.searchParams.get("p");
  if (part === "pasos") {
    const step = async (q: string, botones: string[], pasos: string[], titulo = "Netflix - Google Chrome") => out.push(`${q} [${pasos}] => ${JSON.stringify((await ask({ meta: q, titulo, botones, pasos })).j)}`);
    await step("Dark / abre Netflix y pon el capítulo tres de Dark", WHO, []);
    await step("Dark / abre Netflix y pon el capítulo tres de Dark", NET, ["Galat"]);
    await step("Dark / abre Netflix y pon el capítulo tres de Dark", NET2, ["Galat", "Dark"]);
    await step("Dark / pon Dark en Netflix", NET2, ["Dark"]);
    await step("Minecraft / quiero ver un video de minecraft", YT, [], "minecraft - YouTube - Google Chrome");
    await step("sáltate la intro", ["Button: Atrás", "Button: Pausar", "Button: Omitir intro", "Button: Subtítulos"], []);
    await step("compra la película", ["Button: Atrás", "Button: Tráiler", "Hyperlink: Más información"], []);
    await step("Lofi / pon lofi", ["Button: Buscar", "Hyperlink: Lofi Girl", "Button: Reproducir Lofi Beats", "Button: Seguir"], [], "Spotify");
    return NextResponse.json(out);
  }
  const lists: [string, string[]][] = part === "2" ? [["es", ES.slice(20)]] : part === "3" ? [["en", EN], ["pt", PT]] : [["es", ES.slice(0, 20)]];
  for (const [idioma, list] of lists) for (let i = 0; i < list.length; i += 7) out.push(...(await Promise.all(list.slice(i, i + 7).map(async (texto) => show(texto, await ask({ texto, idioma }))))));
  return NextResponse.json(out);
}
