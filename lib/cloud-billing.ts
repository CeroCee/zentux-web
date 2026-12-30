import { siteOrigin } from "./acceso";
import { stripeReq } from "./plus";
import { cloudPlans, type CloudPlan, type Interval } from "./cloud";
import { localPath, type Lang } from "./idiomas";
import { carpeta, type Deposito } from "@/nube/musica";
import { billingKey, readRecord, type CloudRecord } from "@/nube/cuota";

type Price = { id: string; unit_amount: number; currency: string; recurring: { interval: string }; lookup_key: string };
type Subscription = {
  id: string; status: string; customer: string; current_period_end?: number;
  cancel_at_period_end: boolean; cancel_at?: number;
  metadata: { service: string; discord_user_id: string };
  items: { data: { price: Price; current_period_end?: number }[] };
};
type Checkout = { id: string; url: string; status: string; client_reference_id: string; subscription?: Subscription };
const lookup = (p: CloudPlan, interval: Interval) => "zentux_cloud_" + p.id + "_" + interval;
const valid = (price: Price, plan: CloudPlan, interval: Interval) =>
  price.lookup_key === lookup(plan, interval) && price.unit_amount === plan[interval] &&
  price.currency === "usd" && price.recurring.interval === interval;

async function getPrice(plan: CloudPlan, interval: Interval) {
  const key = lookup(plan, interval);
  const prices = await stripeReq("prices", "GET", { "lookup_keys[0]": key, active: "true" });
  let price = (prices.data as Price[])[0];
  if (!price) {
    // El catálogo se crea una vez, incluso si dos usuarios eligen el mismo plan.
    price = await stripeReq("prices", "POST", {
      lookup_key: key, currency: "usd", unit_amount: String(plan[interval]),
      "recurring[interval]": interval, "product_data[name]": "Zentux Cloud " + plan.name + " · " + plan.gb + " GB",
    }, key) as Price;
  }
  if (!valid(price, plan, interval)) throw new Error("cloud_price");
  return price.id;
}

export function subscriptionState(sub: Subscription, user: string): CloudRecord {
  if (sub.metadata.service !== "cloud" || sub.metadata.discord_user_id !== user) throw new Error("cloud_owner");
  if (["canceled", "incomplete_expired"].includes(sub.status)) return {};
  const item = sub.items.data[0];
  const interval = item.price.recurring.interval;
  if (interval !== "month" && interval !== "year") throw new Error("cloud_interval");
  const plan = cloudPlans.find(p => valid(item.price, p, interval));
  if (!plan || sub.items.data.length !== 1) throw new Error("cloud_price");
  return {
    subscription: sub.id, customer: sub.customer, plan: plan.id, interval,
    until: item.current_period_end || sub.current_period_end,
    active: sub.status === "active", canceling: Boolean(sub.cancel_at_period_end || sub.cancel_at),
  };
}

async function save(bucket: Deposito, root: string, record: CloudRecord, etag?: string) {
  const saved = await bucket.put(billingKey(root), JSON.stringify(record), {
    onlyIf: etag ? { etagMatches: etag } : { etagDoesNotMatch: "*" },
  });
  if (!saved) throw new Error("cloud_conflict");
  return { record, etag: saved.etag };
}

// Releer Stripe evita que un aviso antiguo reactive una suscripción cancelada.
export async function syncCloud(bucket: Deposito, user: string) {
  const root = carpeta(user);
  const state = await readRecord(bucket, root);
  const { checkout, subscription } = state.record;
  let next: CloudRecord;
  if (subscription) {
    const sub = await stripeReq("subscriptions/" + subscription, "GET") as Subscription;
    next = subscriptionState(sub, user);
  } else if (checkout) {
    const session = await stripeReq("checkout/sessions/" + checkout, "GET", { "expand[]": "subscription" }) as Checkout;
    if (session.client_reference_id !== user) throw new Error("cloud_owner");
    if (session.status === "open") return { ...state, url: session.url };
    if (session.status === "expired") next = {};
    else if (session.subscription) next = subscriptionState(session.subscription, user);
    else throw new Error("cloud_processing");
  } else return state;
  if (JSON.stringify(state.record) === JSON.stringify(next)) return state;
  return save(bucket, root, next, state.etag);
}

export async function startCloud(bucket: Deposito, user: string, lang: Lang, plan: CloudPlan, interval: Interval) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) throw new Error("cloud_webhook");
  const state = await syncCloud(bucket, user);
  if (state.record.subscription) throw new Error("cloud_subscribed");
  const price = await getPrice(plan, interval);
  const back = siteOrigin + localPath(lang, "/cloud");
  if (state.record.checkout) {
    if (state.record.plan === plan.id && state.record.interval === interval && "url" in state) return state.url;
    await stripeReq("checkout/sessions/" + state.record.checkout + "/expire", "POST");
  }
  const session = await stripeReq("checkout/sessions", "POST", {
    mode: "subscription", client_reference_id: user,
    "payment_method_types[0]": "card",
    "line_items[0][price]": price, "line_items[0][quantity]": "1",
    "metadata[service]": "cloud", "metadata[discord_user_id]": user,
    "subscription_data[metadata][service]": "cloud", "subscription_data[metadata][discord_user_id]": user,
    success_url: back + "?cloud=ok", cancel_url: back,
  }) as Checkout;
  if (!session.id || !session.url || (siteOrigin === "https://zentux.gg" && !session.id.startsWith("cs_live_"))) throw new Error("cloud_checkout");
  // Solo el ganador puede entregar su URL al navegador.
  try {
    await save(bucket, carpeta(user), { checkout: session.id, plan: plan.id, interval }, state.etag);
  } catch (error) {
    await stripeReq("checkout/sessions/" + session.id + "/expire", "POST");
    throw error;
  }
  return session.url;
}
