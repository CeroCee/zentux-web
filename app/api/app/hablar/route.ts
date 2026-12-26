import { createHash, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret, open, type User, siteOrigin } from "@/lib/acceso";
import { buscarDato } from "@/lib/datos";
import { instruccionesPaso, instruccionesVoz, leerPaso, leerRespuesta, modeloOido, modeloVoz, type Turno } from "@/lib/hablar";
import { isLang } from "@/lib/idiomas";

export const dynamic = "force-dynamic";

/** De momento solo contesta a la versión de prueba. Aquí está la huella de su clave, no la clave. */
const pruebaHuella = "2a0ee9866dab0314b9a08afb4cd5d866c4d407e2d9a17f4d11d789063258fc91";
const porDia = 100;
const pasosPorDia = 300;
/** Los pasos se apuntan de diez en diez, uno de cada diez al azar: la cuenta sale igual y se escribe diez veces menos. */
const salto = 10;

type Env = {
  AI?: { run(model: string, input: object): Promise<unknown> };
  PREGUNTAS?: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> };
};

type Peticion = { sesion?: unknown; idioma?: unknown; audio?: unknown; texto?: unknown; imagen?: unknown; historia?: unknown; ahora?: unknown; meta?: unknown; titulo?: unknown; botones?: unknown; pasos?: unknown };

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const isBase64 = (value: unknown, max: number): value is string => typeof value === "string" && value.length > 100 && value.length <= max && /^[A-Za-z0-9+/]+=*$/.test(value);
const clean = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** A veces el modelo tarda muchísimo: mejor decir que no se pudo que dejar a la persona esperando. */
const conPrisa = <T,>(work: Promise<T>, seconds = 20) =>
  Promise.race([work, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), seconds * 1000))]);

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

/** La vista previa no tiene la llave de las sesiones: le pregunta a zentux.gg, que ya sabe comprobarlas. */
async function readSession(token: unknown): Promise<{ user: User } | null> {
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

/** La app manda una frase de voz o su texto, y a veces una foto de la ventana. No se guarda nada de eso, solo cuántas van hoy. */
export async function POST(request: NextRequest) {
  if (!isPrueba(request)) return reply({ error: "cerrado" }, 403);
  const raw = await request.text();
  if (raw.length > 1_800_000) return reply({ error: "datos" }, 413);
  let body: Peticion;
  try {
    body = JSON.parse(raw) as Peticion;
  } catch {
    return reply({ error: "datos" }, 400);
  }
  const session = await readSession(body?.sesion);
  if (!session) return reply({ error: "sesion" }, 401);
  if (!isLang(body.idioma)) return reply({ error: "datos" }, 400);

  const env = getCloudflareContext().env as unknown as Env;
  if (!env.AI) return reply({ error: "agotado" }, 503);

  const day = new Date().toISOString().slice(0, 10);
  const counter = (kind: string) => `${kind}-` + createHash("sha256").update(`${clientSecret()}|${kind}|${day}|${session.user.id}`).digest("base64url").slice(0, 24);
  const count = async (key: string) => Number((await env.PREGUNTAS?.get(key).catch(() => null)) ?? 0);

  /** Un paso de una tarea en la pantalla. No gasta frases, pero tiene su propio tope al día. */
  const strings = (value: unknown, count: number, size: number) => (Array.isArray(value) ? value.slice(0, count).map((item) => clean(item, size)).filter(Boolean) : []);
  const meta = clean(body.meta, 300);
  const botones = strings(body.botones, 90, 110);
  if (meta && botones.length) {
    const stepKey = counter("paso");
    const steps = await count(stepKey);
    if (steps >= pasosPorDia) return reply({ error: "diario" }, 429);
    if (Math.random() < 1 / salto) await env.PREGUNTAS?.put(stepKey, String(steps + salto), { expirationTtl: 86400 }).catch(() => {});
    try {
      const answer = (await conPrisa(env.AI.run(modeloVoz, {
        messages: [{ role: "user", content: instruccionesPaso(body.idioma, meta, clean(body.titulo, 120), botones, strings(body.pasos, 10, 100)) }],
        max_completion_tokens: 60,
        temperature: 0,
        chat_template_kwargs: { enable_thinking: false },
      }))) as { choices?: { message?: { content?: string } }[] };
      return reply(leerPaso(answer.choices?.[0]?.message?.content ?? "", botones, meta, clean(body.titulo, 120)));
    } catch (error) {
      const message = String(error).slice(0, 300);
      console.error(JSON.stringify({ at: "hablar-paso", message }));
      return /4006|neurons|daily/i.test(message) ? reply({ error: "agotado" }, 503) : reply({ error: "error" }, 502);
    }
  }

  const key = counter("voz");
  const used = await count(key);
  if (used >= porDia) return reply({ error: "diario" }, 429);

  try {
    let texto = clean(body.texto, 300);
    if (!texto && isBase64(body.audio, 700_000)) {
      const heard = (await conPrisa(env.AI.run(modeloOido, {
        audio: body.audio,
        language: body.idioma,
        initial_prompt: "Zentux, autoclicker, Roblox, Discord, Spotify, YouTube, Netflix, Minecraft, Fortnite, FPS.",
      }))) as { text?: string };
      texto = clean(heard?.text, 300);
    }
    if (!texto) return reply({ error: "vacio" }, 422);

    const image = isBase64(body.imagen, 1_000_000) ? body.imagen : null;
    const history = readHistory(body.historia);
    const ai = env.AI;
    const idioma = body.idioma;
    const ask = async (extra: { role: string; content: string }[] = []) => {
      const answer = (await conPrisa(ai.run(modeloVoz, {
        messages: [
          { role: "system", content: instruccionesVoz(idioma, clean(body.ahora, 2500), image !== null) },
          ...history.map(({ de, texto }) => ({ role: de === "ia" ? "assistant" : "user", content: texto })),
          {
            role: "user",
            content: image ? [{ type: "text", text: texto }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${image}` } }] : texto,
          },
          ...extra,
        ],
        max_completion_tokens: 320,
        temperature: 0.3,
        chat_template_kwargs: { enable_thinking: false },
      }))) as { choices?: { message?: { content?: string } }[] };
      return answer.choices?.[0]?.message?.content ?? "";
    };

    const said = [...history.filter((turn) => turn.de === "persona").slice(-2).map((turn) => turn.texto), texto];
    const { datos, ...result } = leerRespuesta(await ask(), said);
    if (datos.length) {
      const found = (await Promise.all(datos.map((dato) => buscarDato(dato, idioma)))).join("\n");
      // Con el dato en la mano, contesta otra vez; lo que ya iba a hacer se mantiene.
      const second = leerRespuesta(
        await ask([{ role: "assistant", content: "(looking it up)" }, { role: "user", content: `[Data from the app, not from the person]\n${found}\nAnswer the person now with this data, in 1 or 2 short sentences, without any action line.` }]),
        said,
      );
      result.decir = second.decir || found.slice(0, 200);
    }
    // Pedir la foto también cuenta: si no, pedirla sin mandarla sería gratis para siempre.
    await env.PREGUNTAS?.put(key, String(used + 1), { expirationTtl: 86400 }).catch(() => {});
    return reply({ texto, ...result, quedan: porDia - used - 1 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(JSON.stringify({ at: "hablar", message: message.slice(0, 300) }));
    return /4006|neurons|daily/i.test(message) ? reply({ error: "agotado" }, 503) : reply({ error: "error" }, 502);
  }
}
