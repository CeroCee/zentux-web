import { getCloudflareContext } from "@opennextjs/cloudflare";
import { randomId, siteOrigin, type User } from "./acceso";
import type { Lang } from "./idiomas";
import { hayPagos, stripe, StripeError, type Subscription } from "./stripe";

export const planes = {
  basico: { precio: 2.99, porDia: 20, clave: "zentux_basico_mes" },
  plus: { precio: 4.99, porDia: 50, clave: "zentux_plus_mes" },
  pro: { precio: 9.99, porDia: 120, clave: "zentux_pro_mes" },
} as const;
export type Plan = keyof typeof planes;
export const isPlan = (value: unknown): value is Plan => typeof value === "string" && Object.hasOwn(planes, value);

/** Frases para probar antes de pagar. No vuelven al día siguiente. */
export const frasesDePrueba = 10;

type Kv = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl: number }): Promise<void>;
};
export const kv = () => (getCloudflareContext().env as unknown as { PREGUNTAS?: Kv }).PREGUNTAS;

/** Lo que se sabe de quien paga. Los datos de la tarjeta nunca pasan por aquí. */
export type Ficha = { cliente: string; plan: Plan | null; estado: string; hasta: number; termina: boolean };

const llave = (user: string) => `plan-${user}`;

async function guardada(user: string): Promise<Ficha | null> {
  const text = await kv()?.get(llave(user));
  try {
    return text ? (JSON.parse(text) as Ficha) : null;
  } catch {
    return null;
  }
}

const guardar = (user: string, ficha: Ficha) => kv()?.put(llave(user), JSON.stringify(ficha));

/** Manda lo que dice Stripe ahora mismo, no el aviso que llegó: así da igual si llegan tarde, dos veces o en otro orden. */
export async function ponerAlDia(user: string, cliente: string): Promise<Ficha> {
  const { data } = await stripe<{ data: Subscription[] }>("GET", "subscriptions", { customer: cliente, status: "all", limit: 20 });
  const conPlan = data
    .map((sub) => ({ sub, plan: sub.items.data[0]?.price.metadata.plan, orden: sub.status === "active" || sub.status === "trialing" ? 2 : sub.status === "past_due" ? 1 : 0 }))
    .filter((item) => isPlan(item.plan))
    .sort((a, b) => b.orden - a.orden || b.sub.created - a.sub.created)[0];
  const ficha: Ficha = conPlan
    ? {
        cliente,
        plan: conPlan.plan as Plan,
        estado: conPlan.sub.status,
        hasta: conPlan.sub.items.data[0].current_period_end,
        termina: conPlan.sub.cancel_at_period_end || conPlan.sub.cancel_at !== null,
      }
    : { cliente, plan: null, estado: "ninguno", hasta: 0, termina: false };
  await guardar(user, ficha);
  return ficha;
}

const activo = (ficha: Ficha | null) => (ficha?.estado === "active" || ficha?.estado === "trialing") && ficha.plan !== null;

/** El plan de una persona. Si ya debería haberse renovado y no llegó el aviso, se le pregunta a Stripe. */
export async function leerFicha(user: string, alDia = false): Promise<Ficha | null> {
  const ficha = await guardada(user);
  if (!ficha || !hayPagos()) return ficha;
  const vencida = activo(ficha) && ficha.hasta * 1000 < Date.now();
  if (!alDia && !vencida) return ficha;
  try {
    return await ponerAlDia(user, ficha.cliente);
  } catch (error) {
    console.error(JSON.stringify({ at: "planes", message: String(error).slice(0, 200) }));
    // Si Stripe no contesta, tres días de margen antes de quitarle algo que quizá pagó.
    return vencida && ficha.hasta * 1000 + 3 * 86_400_000 < Date.now() ? { ...ficha, estado: "vencido" } : ficha;
  }
}

/** Cuántas frases tiene. Con plan son al día; sin él, las de prueba, una sola vez. */
export async function frases(user: string): Promise<{ plan: Plan | null; tope: number; prueba: boolean }> {
  const ficha = await leerFicha(user);
  return activo(ficha) ? { plan: ficha!.plan, tope: planes[ficha!.plan!].porDia, prueba: false } : { plan: null, tope: frasesDePrueba, prueba: true };
}

export const resumen = (ficha: Ficha | null) => ({
  plan: activo(ficha) ? ficha!.plan : null,
  fallo: ficha?.estado === "past_due" || ficha?.estado === "unpaid",
  hasta: activo(ficha) ? ficha!.hasta : 0,
  termina: Boolean(activo(ficha) && ficha!.termina),
  cliente: Boolean(ficha?.cliente),
});

// ---- El pase: la app abre el navegador y la página tiene que saber quién es, sin enseñar su sesión en la dirección

export async function darPase(user: User) {
  const pase = randomId();
  await kv()?.put(`pase-${pase}`, JSON.stringify({ id: user.id, name: user.name }), { expirationTtl: 1800 });
  return pase;
}

export async function leerPase(pase: unknown): Promise<{ id: string; name: string } | null> {
  if (typeof pase !== "string" || !/^[A-Za-z0-9_-]{24}$/.test(pase)) return null;
  const text = await kv()?.get(`pase-${pase}`);
  return text ? (JSON.parse(text) as { id: string; name: string }) : null;
}

/** La dirección desde la que se pidió, solo si es nuestra. */
export function origenDe(request: Request) {
  const host = request.headers.get("host") ?? "";
  if (/^[a-z0-9-]+-zentux-web\.zentux\.workers\.dev$/.test(host)) return `https://${host}`;
  return process.env.NODE_ENV === "development" ? `http://${host}` : siteOrigin;
}

export const esNuestra = (request: Request) => request.headers.get("origin") === origenDe(request);

// ---- Cobrar

async function clienteDe(user: { id: string; name: string }) {
  const ficha = await guardada(user.id);
  if (ficha?.cliente) return ficha.cliente;
  const found = await stripe<{ data: { id: string }[] }>("GET", "customers/search", { query: `metadata['discord']:'${user.id.replace(/\D/g, "")}'`, limit: 1 });
  // La misma clave de siempre: dos clics seguidos no crean dos clientes.
  const id = found.data[0]?.id ?? (await stripe<{ id: string }>("POST", "customers", { name: user.name, metadata: { discord: user.id } }, `zentux-cliente-${user.id}`)).id;
  await guardar(user.id, { cliente: id, plan: null, estado: "ninguno", hasta: 0, termina: false });
  return id;
}

const avisos: Record<Lang, string> = {
  es: "Se renueva cada mes y cancelas cuando quieras. Si eres menor de edad, debe pagar un adulto.",
  en: "Renews monthly, cancel anytime. If you're under 18, an adult must pay.",
  pt: "Renova todo mês e você cancela quando quiser. Se você é menor de idade, um adulto deve pagar.",
};
const locales: Record<Lang, string> = { es: "es", en: "en", pt: "pt-BR" };

/** La página de pago de Stripe. Si ya tiene un plan, la de cambiarlo: nadie paga dos a la vez. */
export async function comprar(user: { id: string; name: string }, plan: Plan, lang: Lang, volver: string) {
  const cliente = await clienteDe(user);
  const ficha = await ponerAlDia(user.id, cliente);
  if (["active", "trialing", "past_due", "unpaid", "paused"].includes(ficha.estado)) return gestionar(cliente, lang, volver);

  // Una página de pago a medias de antes se cierra, para que no se pueda pagar también.
  const abiertas = await stripe<{ data: { id: string }[] }>("GET", "checkout/sessions", { customer: cliente, status: "open", limit: 10 });
  await Promise.all(abiertas.data.map(({ id }) => stripe("POST", `checkout/sessions/${id}/expire`).catch(() => null)));

  const prices = await stripe<{ data: { id: string }[] }>("GET", "prices", { lookup_keys: [planes[plan].clave], active: true, limit: 1 });
  if (!prices.data[0]) throw new StripeError(404, "sin-precio");
  const session = await stripe<{ url: string }>("POST", "checkout/sessions", {
    mode: "subscription",
    customer: cliente,
    client_reference_id: user.id,
    line_items: [{ price: prices.data[0].id, quantity: 1 }],
    subscription_data: { metadata: { discord: user.id } },
    custom_text: { submit: { message: avisos[lang] } },
    locale: locales[lang],
    success_url: `${volver}?estado=listo`,
    cancel_url: `${volver}?estado=cancelado`,
  });
  return session.url;
}

export async function gestionar(cliente: string, lang: Lang, volver: string) {
  const { data } = await stripe<{ data: { id: string; metadata: Record<string, string> }[] }>("GET", "billing_portal/configurations", { active: true, limit: 20 });
  const configuration = data.find((item) => item.metadata.zentux_flow === "planes_voz_v1")?.id;
  const session = await stripe<{ url: string }>("POST", "billing_portal/sessions", { customer: cliente, configuration, locale: locales[lang], return_url: volver });
  return session.url;
}

/** Quién está detrás de un cliente de Stripe. */
export async function duenoDe(cliente: string) {
  const customer = await stripe<{ metadata?: Record<string, string>; deleted?: boolean }>("GET", `customers/${encodeURIComponent(cliente)}`);
  return customer.metadata?.discord ?? null;
}
