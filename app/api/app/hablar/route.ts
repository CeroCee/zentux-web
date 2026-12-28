import { createHash, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret, open, type User } from "@/lib/acceso";
import { instruccionesPantalla, instruccionesVoz, leerPaso, leerRespuesta, modeloOido, modeloVoz, pantallaUsuario, type Turno } from "@/lib/hablar";
import { isLang } from "@/lib/idiomas";
import { planEfectivo, sigueEnDiscord, type PlusEnv } from "@/lib/plus";

export const dynamic = "force-dynamic";

/** De momento solo contesta a la versión de prueba. Aquí está la huella de su clave, no la clave. */
const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";
const porDia = 100;

type Env = PlusEnv & {
  AI?: { run(model: string, input: object): Promise<unknown> };
};

type Peticion = { sesion?: unknown; idioma?: unknown; audio?: unknown; texto?: unknown; imagen?: unknown; historia?: unknown; ahora?: unknown; meta?: unknown; titulo?: unknown; botones?: unknown; pasos?: unknown };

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

  // Candado Zentux Plus: la versión de prueba pasa; el resto necesita estar en el Discord y tener plan activo.
  const prueba = isPrueba(request);
  let cap = porDia;
  if (!prueba) {
    const member = await sigueEnDiscord(env, session.user.id);
    if (member === false) return reply({ error: "sesion" }, 403); // baneado del Discord → fuera
    const pe = await planEfectivo(env, session.user.id); // rol de Discord o suscripción pagada
    if (!pe.active) return reply({ error: "plan", plan: pe.plan }, 402);
    cap = pe.frasesDia > 0 ? pe.frasesDia : porDia;
  }

  const day = new Date().toISOString().slice(0, 10);
  const key = "voz-" + createHash("sha256").update(`${clientSecret()}|voz|${day}|${session.user.id}`).digest("base64url").slice(0, 24);
  const used = Number((await env.PREGUNTAS?.get(key).catch(() => null)) ?? 0);
  if (used >= cap) return reply({ error: "diario" }, 429);

  // Pulsar por mí: la app manda el objetivo y la lista de lo que hay en pantalla; aquí se decide qué tocar.
  if (Array.isArray(body.botones)) {
    const meta = clean(body.meta, 200);
    const titulo = clean(body.titulo, 200);
    const botones = body.botones.slice(0, 90).map((item) => clean(item, 120)).filter(Boolean);
    const pasos = Array.isArray(body.pasos) ? body.pasos.slice(0, 20).map((item) => clean(item, 120)).filter(Boolean) : [];
    if (!meta || botones.length === 0) return reply({ error: "vacio" }, 422);
    try {
      const step = (await env.AI.run(modeloVoz, {
        messages: [
          { role: "system", content: instruccionesPantalla(body.idioma) },
          { role: "user", content: pantallaUsuario(meta, titulo, botones, pasos) },
        ],
        max_completion_tokens: 30,
        temperature: 0.2,
        chat_template_kwargs: { enable_thinking: false },
      })) as { choices?: { message?: { content?: string } }[] };
      const paso = leerPaso(step.choices?.[0]?.message?.content ?? "", botones.length);
      // Ver la pantalla y pulsar es de pago: 1 frase por tarea, solo en el primer paso.
      const cost = pasos.length === 0 ? 1 : 0;
      if (cost) await env.PREGUNTAS?.put(key, String(used + cost), { expirationTtl: 86400 }).catch(() => {});
      return reply({ error: null, pulsar: paso.pulsar, bajar: paso.bajar, listo: paso.listo, decir: paso.decir, quedan: Math.max(0, cap - used - cost) });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(JSON.stringify({ at: "pantalla", message: message.slice(0, 300) }));
      return /4006|neurons|daily/i.test(message) ? reply({ error: "agotado" }, 503) : reply({ error: "error" }, 502);
    }
  }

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
