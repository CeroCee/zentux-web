import type { NextRequest } from "next/server";
import { isLang, localPath } from "@/lib/idiomas";
import { reply } from "@/lib/pagos-ruta";
import { darPase, frases, kv, origenDe, planes } from "@/lib/planes";
import { contador } from "@/lib/cuenta";
import { isPrueba, readSession } from "@/lib/sesion";
import { hayPagos } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Para la app: qué plan tiene, cuántas frases le quedan y, con "abrir", la dirección de los planes ya con su cuenta. */
export async function POST(request: NextRequest) {
  if (!isPrueba(request)) return reply({ error: "cerrado" }, 403);
  const body = (await request.json().catch(() => null)) as { sesion?: unknown; idioma?: unknown; abrir?: unknown } | null;
  const session = await readSession(body?.sesion);
  if (!session) return reply({ error: "sesion" }, 401);
  if (!hayPagos()) return reply({ plan: null, prueba: false, tope: 0, quedan: -1 });
  const { plan, tope, prueba } = await frases(session.user.id);
  const used = Number((await kv()?.get(contador(session.user.id, prueba ? "gratis" : "voz"))) ?? 0);
  const url = body?.abrir ? `${origenDe(request)}${localPath(isLang(body.idioma) ? body.idioma : "es", "/planes")}#pase=${await darPase(session.user)}` : undefined;
  return reply({ plan, prueba, tope, quedan: Math.max(0, tope - used), url, planes: Object.keys(planes).length });
}
