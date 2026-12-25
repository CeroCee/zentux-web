import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { clientSecret } from "@/lib/acceso";
import { isLang } from "@/lib/idiomas";
import { maxPregunta, type Mensaje } from "@/lib/chat";
import { instrucciones, modelo, porDia } from "@/lib/preguntas";

export const dynamic = "force-dynamic";

type Env = {
  AI?: { run(model: string, input: object): Promise<ReadableStream> };
  PREGUNTAS?: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> };
  RITMO?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const fail = (error: "datos" | "limite" | "diario" | "agotado" | "error", status: number) =>
  NextResponse.json({ error }, { status, headers: { "cache-control": "no-store" } });

/** Las últimas preguntas y respuestas, recortadas. La última tiene que ser de la persona. */
function readMessages(value: unknown): Mensaje[] | null {
  if (!Array.isArray(value)) return null;
  const messages: Mensaje[] = [];
  for (const item of value.slice(-5)) {
    const texto = typeof item?.texto === "string" ? item.texto.trim() : "";
    if (!texto || (item.de !== "persona" && item.de !== "ia")) return null;
    messages.push({ de: item.de, texto: texto.slice(0, item.de === "persona" ? maxPregunta : 1200) });
  }
  while (messages[0]?.de === "ia") messages.shift();
  return messages.at(-1)?.de === "persona" ? messages : null;
}

/** Un código de un solo día a partir de la IP: sirve para contar sin guardar la dirección. */
function visitorKey(request: NextRequest) {
  const ip = request.headers.get("cf-connecting-ip") ?? "";
  // En IPv6 cada casa tiene un bloque entero: cuenta el bloque, no cada dirección.
  const place = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${clientSecret()}|${day}|${place}`).digest("base64url").slice(0, 24);
}

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return fail("datos", 403);
  const raw = await request.text();
  if (raw.length > 12000) return fail("datos", 413);
  let body: { idioma?: unknown; mensajes?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("datos", 400);
  }
  const messages = readMessages(body?.mensajes);
  if (!messages || !isLang(body.idioma)) return fail("datos", 400);

  const { env: bindings, ctx } = getCloudflareContext();
  const env = bindings as unknown as Env;
  if (!env.AI) return fail("agotado", 503);

  const key = visitorKey(request);
  if (env.RITMO && !(await env.RITMO.limit({ key })).success) return fail("limite", 429);
  const used = Number((await env.PREGUNTAS?.get(key).catch(() => null)) ?? 0);
  if (used >= porDia) return fail("diario", 429);

  try {
    const stream = await env.AI.run(modelo, {
      messages: [
        { role: "system", content: instrucciones(body.idioma, messages) },
        ...messages.map(({ de, texto }) => ({ role: de === "ia" ? "assistant" : "user", content: texto })),
      ],
      max_completion_tokens: 700,
      temperature: 0.3,
      chat_template_kwargs: { enable_thinking: false },
      stream: true,
    });
    if (env.PREGUNTAS) ctx.waitUntil(env.PREGUNTAS.put(key, String(used + 1), { expirationTtl: 86400 }).catch(() => {}));
    return new Response(stream, { headers: { "content-type": "text/event-stream", "cache-control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(JSON.stringify({ at: "preguntar", message: message.slice(0, 300) }));
    // 4006 es el aviso de Cloudflare de que se acabó el tope gratis del día.
    return /4006|neurons|daily/i.test(message) ? fail("agotado", 503) : fail("error", 502);
  }
}
