import { createHash, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret, open, siteOrigin, type User } from "@/lib/acceso";
import { isLang, localPath, type Lang } from "@/lib/idiomas";

export const dynamic = "force-dynamic";

const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";
const porDia = 100;

type Env = {
  PREGUNTAS?: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> };
};

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

function isPrueba(request: NextRequest) {
  const given = createHash("sha256").update(request.headers.get("x-zentux-prueba") ?? "").digest();
  return timingSafeEqual(given, Buffer.from(pruebaHuella, "hex"));
}

type Plan = { active: boolean; plan: string | null; frasesDia: number };
async function fetchPlan(discordUserId: string, env: Env): Promise<Plan | null> {
  const base = String(process.env.LICENSE_API_URL || process.env.NEXT_PUBLIC_LICENSE_API_URL || "").replace(/\/+$/, "");
  const secret = String(process.env.WEB_APP_SECRET || "");
  if (!base || !secret) return null;
  const cacheKey = "plan-" + createHash("sha256").update(`${clientSecret()}|plan|${discordUserId}`).digest("base64url").slice(0, 24);
  const cached = await env.PREGUNTAS?.get(cacheKey).catch(() => null);
  if (cached) {
    try { return JSON.parse(cached) as Plan; } catch {}
  }
  try {
    const r = await fetch(`${base}/api/web/subscription`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-web-secret": secret },
      body: JSON.stringify({ discordUserId }),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as Partial<Plan>;
    const plan: Plan = { active: Boolean(data.active), plan: data.plan ?? null, frasesDia: Number(data.frasesDia) || 0 };
    await env.PREGUNTAS?.put(cacheKey, JSON.stringify(plan), { expirationTtl: 60 }).catch(() => {});
    return plan;
  } catch {
    return null;
  }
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
    const plan = await fetchPlan(session.user.id, env);
    if (plan?.active) {
      planName = plan.plan;
      cap = plan.frasesDia > 0 ? plan.frasesDia : porDia;
    }
  }

  const quedan = planName ? Math.max(0, cap - used) : 0;
  const url = body.abrir ? `${siteOrigin}${localPath(lang, "/plus")}` : undefined;

  return reply({ error: null, plan: planName, prueba: false, quedan, ...(url ? { url } : {}) });
}
