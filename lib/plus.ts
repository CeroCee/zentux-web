// Zentux Plus, todo en el worker (sin servidor de licencias).
// - La suscripción de cada usuario vive en KV: sub:<discordId>.
// - La membresía del Discord se re-comprueba con el token de Discord del propio usuario
//   (refresh token guardado al entrar), cacheada en member:<discordId>.
import { createHash } from "node:crypto";
import { clientId, clientSecret, discordApi, guildId, seal, open } from "@/lib/acceso";

export type PlusEnv = {
  PREGUNTAS?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl: number }): Promise<void>;
    delete?(key: string): Promise<void>;
  };
};

// Frases/día por plan (coincide con la metadata de Stripe).
export const PLAN_FRASES: Record<string, number> = { basico: 20, plus: 50, pro: 120 };
export const planFrases = (plan: string | null): number => (plan ? PLAN_FRASES[plan] ?? 0 : 0);
export const esPlanValido = (plan: unknown): plan is "basico" | "plus" | "pro" =>
  plan === "basico" || plan === "plus" || plan === "pro";

// ---- Suscripción en KV ----
export type Sub = { plan: string | null; status: string; until: number; cus?: string; sub?: string };

const subKey = (discordId: string) => "sub:" + discordId;

export async function leerSub(env: PlusEnv, discordId: string): Promise<Sub | null> {
  const raw = await env.PREGUNTAS?.get(subKey(discordId)).catch(() => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Sub;
  } catch {
    return null;
  }
}

export async function guardarSub(env: PlusEnv, discordId: string, sub: Sub): Promise<void> {
  // 40 días de vida: más que cualquier ciclo mensual; cada pago/renovación lo refresca.
  await env.PREGUNTAS?.put(subKey(discordId), JSON.stringify(sub), { expirationTtl: 40 * 24 * 3600 }).catch(() => {});
}

export function subActivo(sub: Sub | null): boolean {
  if (!sub) return false;
  if (!["active", "trialing"].includes(sub.status)) return false;
  return !sub.until || sub.until * 1000 > Date.now();
}

// ---- Firma del webhook de Stripe (Web Crypto, sin SDK) ----
export async function verificarStripe(payload: string, sigHeader: string | null, secret: string): Promise<boolean> {
  if (!sigHeader || !secret) return false;
  const parts: Record<string, string> = {};
  for (const piece of sigHeader.split(",")) {
    const [k, v] = piece.split("=");
    if (k && v) parts[k.trim()] = v.trim();
  }
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(Number(t)) || Math.abs(now - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== v1.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
  return diff === 0;
}

// ---- Stripe por REST (sin SDK, con fetch) ----
export async function stripeReq(
  path: string,
  method: "GET" | "POST" | "DELETE",
  params?: Record<string, string>,
  idempotencyKey?: string
): Promise<Record<string, unknown>> {
  const key = String(process.env.STRIPE_SECRET_KEY || "");
  if (!key) throw new Error("stripe_sin_clave");
  const qs = params ? new URLSearchParams(params).toString() : "";
  const url = "https://api.stripe.com/v1/" + path + (method === "GET" && qs ? "?" + qs : "");
  const res = await fetch(url, {
    method,
    headers: {
      authorization: `Bearer ${key}`,
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      ...(method === "POST" ? { "content-type": "application/x-www-form-urlencoded" } : {}),
    },
    body: method === "POST" && qs ? qs : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error("stripe_" + res.status);
  return data;
}

export const lookupDe = (plan: string): string =>
  ({ basico: "zentux_basico_mes", plus: "zentux_plus_mes", pro: "zentux_pro_mes" })[plan] || "";

/** Cancela ya la suscripción de Stripe de un usuario (al banearlo). Silencioso si no tiene o falla. */
export async function cancelarSubStripe(sub: Sub | null): Promise<void> {
  if (!sub?.sub) return;
  try {
    await stripeReq("subscriptions/" + encodeURIComponent(sub.sub), "DELETE");
  } catch {
    // si falla, no bloquea el baneo; el acceso ya queda cortado por membresía
  }
}

// ---- Membresía del Discord (baneo = fuera de las apps), por servidor ----
// Guardamos el refresh token del usuario (sellado) al entrar; con él re-comprobamos su
// pertenencia al servidor sin pedir nada al dueño ni usar un bot.
const rtKey = (discordId: string) => "rt:" + discordId;
const memberKey = (discordId: string) =>
  "member:" + createHash("sha256").update(`${clientSecret()}|member|${discordId}`).digest("base64url").slice(0, 24);

export async function guardarRefresh(env: PlusEnv, discordId: string, refreshToken: string): Promise<void> {
  if (!refreshToken) return;
  await env.PREGUNTAS?.put(rtKey(discordId), seal("refresh", { rt: refreshToken }, 365 * 24 * 3600)).catch(() => {});
}

// Rol de Discord que da Plus automático (sin pago). Configurable por variable; por defecto, el rol dado.
const PLUS_ROLE_ID = process.env.PLUS_ROLE_ID || "1457866088715915364";
const PLUS_ROLE_PLAN = (process.env.PLUS_ROLE_PLAN || "plus").toLowerCase();

export type EstadoDiscord = { member: boolean; roles: string[] };

/** Estado del usuario en el Discord (si sigue dentro y qué roles tiene), cacheado 30 min. null: no se pudo comprobar. */
export async function estadoDiscord(env: PlusEnv, discordId: string): Promise<EstadoDiscord | null> {
  const cached = await env.PREGUNTAS?.get(memberKey(discordId)).catch(() => null);
  if (cached) {
    try {
      return JSON.parse(cached) as EstadoDiscord;
    } catch {}
  }

  const sealed = await env.PREGUNTAS?.get(rtKey(discordId)).catch(() => null);
  const data = sealed ? open<{ rt: string }>("refresh", sealed) : null;
  if (!data?.rt) return null; // sin refresh token no podemos re-comprobar

  try {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret(),
      grant_type: "refresh_token",
      refresh_token: data.rt,
    });
    const tokenRes = await fetch(`${discordApi}/oauth2/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!tokenRes.ok) return null;
    const tok = (await tokenRes.json()) as { access_token?: string; refresh_token?: string };
    if (tok.refresh_token) await guardarRefresh(env, discordId, tok.refresh_token);
    if (!tok.access_token) return null;

    const memberRes = await fetch(`${discordApi}/users/@me/guilds/${guildId}/member`, {
      headers: { authorization: `Bearer ${tok.access_token}` },
    });
    let estado: EstadoDiscord;
    if (memberRes.ok) {
      const m = (await memberRes.json()) as { roles?: unknown };
      estado = { member: true, roles: Array.isArray(m.roles) ? m.roles.map((r) => String(r)) : [] };
    } else {
      estado = { member: false, roles: [] };
    }
    await env.PREGUNTAS?.put(memberKey(discordId), JSON.stringify(estado), { expirationTtl: 1800 }).catch(() => {});
    return estado;
  } catch {
    return null;
  }
}

/** true: sigue en el Discord. false: baneado/fuera. null: no se pudo comprobar (no se bloquea por esto). */
export async function sigueEnDiscord(env: PlusEnv, discordId: string): Promise<boolean | null> {
  const e = await estadoDiscord(env, discordId);
  return e === null ? null : e.member;
}

/** Plan efectivo: primero el rol de Discord (Plus automático), si no, la suscripción pagada en KV. */
export type PlanEfectivo = { active: boolean; plan: string | null; frasesDia: number; fuente: "rol" | "pago" | null };

export async function planEfectivo(env: PlusEnv, discordId: string): Promise<PlanEfectivo> {
  const est = await estadoDiscord(env, discordId);
  if (est?.member && PLUS_ROLE_ID && est.roles.includes(PLUS_ROLE_ID) && esPlanValido(PLUS_ROLE_PLAN)) {
    return { active: true, plan: PLUS_ROLE_PLAN, frasesDia: planFrases(PLUS_ROLE_PLAN), fuente: "rol" };
  }
  const sub = await leerSub(env, discordId);
  if (subActivo(sub)) return { active: true, plan: sub!.plan, frasesDia: planFrases(sub!.plan), fuente: "pago" };
  return { active: false, plan: null, frasesDia: 0, fuente: null };
}
