import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { challengeOf, open, seal, SESSION_EPOCH, sessionSeconds, type User } from "@/lib/acceso";
import { cancelarSubStripe, leerSub, sigueEnDiscord, type PlusEnv } from "@/lib/plus";

export const dynamic = "force-dynamic";

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** El programa cambia aquí su ticket por una sesión de 30 días, o comprueba la que ya tiene. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { ticket?: unknown; verificador?: unknown; sesion?: unknown } | null;

  if (typeof body?.ticket === "string" && typeof body.verificador === "string" && body.verificador.length <= 200) {
    const ticket = open<{ user: User; challenge: string }>("ticket", body.ticket);
    if (!ticket || challengeOf(body.verificador) !== ticket.challenge) return reply({ activa: false, motivo: "ticket" }, 401);
    const sesion = seal("sesion", { user: ticket.user, epoch: SESSION_EPOCH }, sessionSeconds);
    return reply({ activa: true, sesion, expira: Math.floor(Date.now() / 1000) + sessionSeconds, usuario: ticket.user });
  }

  const session = open<{ user: User }>("sesion", body?.sesion);
  if (!session) return reply({ activa: false, motivo: "sesion" }, 401);

  // El "pase": cada vez que la app revalida, comprobamos que sigue en el Discord.
  // Si lo banearon, lo sacamos de las apps y le cancelamos el Plus para no cobrarle.
  const env = getCloudflareContext().env as unknown as PlusEnv;
  const member = await sigueEnDiscord(env, session.user.id);
  if (member === false) {
    const sub = await leerSub(env, session.user.id);
    if (sub) await cancelarSubStripe(sub);
    // 401 para que la app lo trate como sesión rechazada y cierre sesión (bloquea la app).
    return reply({ activa: false, motivo: "baneado" }, 401);
  }

  return reply({ activa: true, sesion: body?.sesion, expira: session.exp, usuario: session.user });
}
