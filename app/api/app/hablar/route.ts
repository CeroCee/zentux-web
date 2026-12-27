import { createHash, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret, open, type User } from "@/lib/acceso";
import { instruccionesVoz, leerRespuesta, modeloOido, modeloVoz, type Turno } from "@/lib/hablar";
import { isLang } from "@/lib/idiomas";

export const dynamic = "force-dynamic";

/** De momento solo contesta a la versión de prueba. Aquí está la huella de su clave, no la clave. */
const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";
const porDia = 100;

type Env = {
  AI?: { run(model: string, input: object): Promise<unknown> };
  PREGUNTAS?: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> };
};

type Peticion = { sesion?: unknown; idioma?: unknown; audio?: unknown; texto?: unknown; imagen?: unknown; historia?: unknown; ahora?: unknown };

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const isBase64 = (value: unknown, max: number): value is string => typeof value === "string" && value.length > 100 && value.length <= max && /^[A-Za-z0-9+/]+=*$/.test(value);
const clean = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

function isPrueba(request: NextRequest) {
  const given = createHash("sha256").update(request.headers.get("x-zentux-prueba") ?? "").digest();
  return timingSafeEqual(given, Buffer.from(pruebaHuella, "hex"));
}

function readHistory(value: unknown): Turno[] {
  if (!Array.isArray(value)) return [];
  const turns = value.slice(-6).map((item): Turno => ({ de: item?.de === "ia" ? "ia" : "persona", texto: clean(item?.texto, 400) })).filter((turn) => turn.texto);
  while (turns[0]?.de === "ia") turns.shift();
  return turns;
}

/** Hablar con Zentux es Zentux Plus: pregunta al servidor de licencias si el usuario tiene un plan activo y cuántas frases/día le tocan. */
type Plan = { active: boolean; plan: string | null; frasesDia: number };
async function getPlan(discordUserId: string, env: Env): Promise<Plan | null> {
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

/** La app manda una frase de voz o su texto, y a veces una foto de la ventana. No se guarda nada de eso, solo cuántas van hoy. */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 1_800_000) return reply({ error: "datos" }, 413);
  let body: Peticion;
  try {
    body = JSON.parse(raw) as Peticion;
  } catch {
    return reply({ error: "datos" }, 400);
  }
  const session = open<{ user: User }>("sesion", body?.sesion);
  if (!session) return reply({ error: "sesion" }, 401);
  if (!isLang(body.idioma)) return reply({ error: "datos" }, 400);

  const env = getCloudflareContext().env as unknown as Env;
  if (!env.AI) return reply({ error: "agotado" }, 503);

  // Candado Zentux Plus: la versión de prueba pasa; el resto necesita plan activo.
  const prueba = isPrueba(request);
  let cap = porDia;
  if (!prueba) {
    const plan = await getPlan(session.user.id, env);
    if (plan === null) return reply({ error: "verificacion" }, 503);
    if (!plan.active) return reply({ error: "plan", plan: plan.plan }, 402);
    cap = plan.frasesDia > 0 ? plan.frasesDia : porDia;
  }

  const day = new Date().toISOString().slice(0, 10);
  const key = "voz-" + createHash("sha256").update(`${clientSecret()}|voz|${day}|${session.user.id}`).digest("base64url").slice(0, 24);
  const used = Number((await env.PREGUNTAS?.get(key).catch(() => null)) ?? 0);
  if (used >= cap) return reply({ error: "diario" }, 429);

  try {
    let texto = clean(body.texto, 300);
    if (!texto && isBase64(body.audio, 700_000)) {
      const heard = (await env.AI.run(modeloOido, {
        audio: body.audio,
        language: body.idioma,
        initial_prompt: "Zentux, autoclicker, Roblox, Discord, Spotify, YouTube, Netflix, Minecraft, Fortnite, FPS.",
      })) as { text?: string };
      texto = clean(heard?.text, 300);
    }
    if (!texto) return reply({ error: "vacio" }, 422);

    const image = isBase64(body.imagen, 1_000_000) ? body.imagen : null;
    const history = readHistory(body.historia);
    const answer = (await env.AI.run(modeloVoz, {
      messages: [
        { role: "system", content: instruccionesVoz(body.idioma, clean(body.ahora, 300), image !== null) },
        ...history.map(({ de, texto }) => ({ role: de === "ia" ? "assistant" : "user", content: texto })),
        {
          role: "user",
          content: image ? [{ type: "text", text: texto }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${image}` } }] : texto,
        },
      ],
      max_completion_tokens: 200,
      temperature: 0.4,
      chat_template_kwargs: { enable_thinking: false },
    })) as { choices?: { message?: { content?: string } }[] };

    const said = [...history.filter((turn) => turn.de === "persona").slice(-2).map((turn) => turn.texto), texto];
    const result = leerRespuesta(answer.choices?.[0]?.message?.content ?? "", said);
    // Ver la pantalla cuesta 3 frases (lleva imagen). Pedir la foto es media respuesta: 0.
    const cost = result.mirar && !image ? 0 : image ? 3 : 1;
    if (cost) await env.PREGUNTAS?.put(key, String(used + cost), { expirationTtl: 86400 }).catch(() => {});
    return reply({ texto, ...result, quedan: Math.max(0, cap - used - cost) });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(JSON.stringify({ at: "hablar", message: message.slice(0, 300) }));
    return /4006|neurons|daily/i.test(message) ? reply({ error: "agotado" }, 503) : reply({ error: "error" }, 502);
  }
}
