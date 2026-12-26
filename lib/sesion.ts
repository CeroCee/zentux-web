import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { clientSecret, open, siteOrigin, type User } from "./acceso";

/** De momento la voz de pago solo contesta a la versión de prueba. Aquí está la huella de su clave, no la clave. */
const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";

export function isPrueba(request: NextRequest) {
  const given = createHash("sha256").update(request.headers.get("x-zentux-prueba") ?? "").digest();
  return timingSafeEqual(given, Buffer.from(pruebaHuella, "hex"));
}

/** La vista previa no tiene la llave de las sesiones: le pregunta a zentux.gg, que ya sabe comprobarlas. */
export async function readSession(token: unknown): Promise<{ user: User } | null> {
  if (clientSecret()) return open<{ user: User }>("sesion", token);
  if (typeof token !== "string" || token.length > 4000) return null;
  try {
    const response = await fetch(`${siteOrigin}/api/app/sesion`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sesion: token }), signal: AbortSignal.timeout(8000) });
    const answer = response.ok ? ((await response.json()) as { activa?: boolean; usuario?: User }) : null;
    return answer?.activa && answer.usuario?.id ? { user: answer.usuario } : null;
  } catch {
    return null;
  }
}
