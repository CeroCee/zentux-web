import { createHash, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret, open, siteOrigin, type User } from "@/lib/acceso";
import { isLang, localPath, type Lang } from "@/lib/idiomas";
import { leerSub, planFrases, subActivo, type PlusEnv } from "@/lib/plus";

export const dynamic = "force-dynamic";

const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";
const porDia = 100;

type Env = PlusEnv;

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

function isPrueba(request: NextRequest) {
  const given = createHash("sha256").update(request.headers.get("x-zentux-prueba") ?? "").digest();
  return timingSafeEqual(given, Buffer.from(pruebaHuella, "hex"));
}

type Peticion = { sesion?: unknown; idioma?: unknown; abrir?: unknown };

/** La app pregunta: ¿tengo plan? ¿cuántas frases me quedan hoy? ¿a dónde voy a hacerme Plus? */
export async function POST(request: NextRequest) {
  let body: Peticion;
  try {
    body = (await request.json()) as Peticion;
  } catch {
    return reply({ error: "datos" }, 400);
  }
  const session = open<{ user: User }>("sesion", body?.sesion);
  if (!session) return reply({ error: "sesion" }, 401);
  const lang: Lang = isLang(body.idioma) ? body.idioma : "es";

  const env = getCloudflareContext().env as unknown as Env;
  const prueba = isPrueba(request);

  const day = new Date().toISOString().slice(0, 10);
  const key = "voz-" + createHash("sha256").update(`${clientSecret()}|voz|${day}|${session.user.id}`).digest("base64url").slice(0, 24);
  const used = Number((await env.PREGUNTAS?.get(key).catch(() => null)) ?? 0);

  let planName: string | null = null;
  let cap = porDia;
  if (prueba) {
    planName = "pro";
  } else {
    const sub = await leerSub(env, session.user.id);
    if (subActivo(sub)) {
      planName = sub!.plan;
      const n = planFrases(sub!.plan);
      cap = n > 0 ? n : porDia;
    }
  }

  const quedan = planName ? Math.max(0, cap - used) : 0;
  const url = body.abrir ? `${siteOrigin}${localPath(lang, "/plus")}` : undefined;

  return reply({ error: null, plan: planName, prueba: false, quedan, ...(url ? { url } : {}) });
}
