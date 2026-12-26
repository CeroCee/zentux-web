import { NextResponse, type NextRequest } from "next/server";
import { open, type User } from "./acceso";
import { isLang, localPath, type Lang } from "./idiomas";
import { esNuestra, leerPase, origenDe } from "./planes";
import { hayPagos } from "./stripe";

export const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

type Pedido = { user: { id: string; name: string }; lang: Lang; body: Record<string, unknown>; volver: string };

/** Lo común de lo que pide la página de planes: que venga de ella, y quién es. */
export async function pedido(request: NextRequest): Promise<Pedido | NextResponse> {
  if (!esNuestra(request)) return reply({ error: "origen" }, 403);
  if (!hayPagos()) return reply({ error: "cerrado" }, 503);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const lang: Lang = isLang(body?.idioma) ? body.idioma : "es";
  const user = (await leerPase(body?.pase)) ?? open<{ user: User }>("sesion", request.cookies.get("zx_sesion")?.value)?.user;
  if (!user) return reply({ error: "sesion" }, 401);
  return { user: { id: user.id, name: user.name }, lang, body: body ?? {}, volver: `${origenDe(request)}${localPath(lang, "/planes")}` };
}

export function fallo(error: unknown) {
  console.error(JSON.stringify({ at: "pagos", message: String(error).slice(0, 200) }));
  return reply({ error: "error" }, 502);
}
