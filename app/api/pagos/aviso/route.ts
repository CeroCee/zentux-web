import { syncCloud } from "@/lib/cloud-billing";
import type { NubeEnv } from "@/nube/musica";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { esPlanValido, guardarSub, verificarStripe, type PlusEnv, type Sub } from "@/lib/plus";

export const dynamic = "force-dynamic";

type StripeObject = Record<string, unknown>;
type StripeEvent = { type?: string; data?: { object?: StripeObject } };

const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const meta = (obj: StripeObject): Record<string, unknown> =>
  (obj.metadata && typeof obj.metadata === "object" ? (obj.metadata as Record<string, unknown>) : {});

function periodEnd(obj: StripeObject): number {
  const direct = Number(obj.current_period_end);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const items = obj.items as { data?: Array<{ current_period_end?: unknown }> } | undefined;
  const fromItem = Number(items?.data?.[0]?.current_period_end);
  return Number.isFinite(fromItem) && fromItem > 0 ? fromItem : 0;
}

/** Stripe avisa cuando alguien paga, renueva o cancela. Guardamos su plan en KV. No guardamos nada más. */
export async function POST(request: NextRequest) {
  const secret = String(process.env.STRIPE_WEBHOOK_SECRET || "");
  const payload = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!(await verificarStripe(payload, sig, secret))) {
    return NextResponse.json({ error: "firma" }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "datos" }, { status: 400 });
  }

  const env = getCloudflareContext().env as unknown as PlusEnv;
  const type = str(event.type);
  const obj = event.data?.object ?? {};
  const m = meta(obj);

  try {
    if (m.service === "cloud") {
      const bucket = (env as NubeEnv).MUSICA;
      const user = str(m.discord_user_id);
      if (!bucket || !user) throw new Error("cloud_config");
      await syncCloud(bucket, user);
      return NextResponse.json({ received: true });
    }
    if (type === "checkout.session.completed") {
      const discordId = str(obj.client_reference_id) || str(m.discord_user_id) || str(m.discordUserId);
      const plan = esPlanValido(m.plan) ? m.plan : null;
      if (discordId && plan) {
        const sub: Sub = {
          plan,
          status: "active",
          until: 0,
          cus: str(obj.customer) || undefined,
          sub: str(obj.subscription) || undefined,
        };
        await guardarSub(env, discordId, sub);
      }
    } else if (type === "customer.subscription.created" || type === "customer.subscription.updated") {
      const discordId = str(m.discord_user_id) || str(m.discordUserId);
      const plan = esPlanValido(m.plan) ? m.plan : null;
      if (discordId && plan) {
        const sub: Sub = {
          plan,
          status: str(obj.status) || "active",
          until: periodEnd(obj),
          cus: str(obj.customer) || undefined,
          sub: str(obj.id) || undefined,
        };
        await guardarSub(env, discordId, sub);
      }
    } else if (type === "customer.subscription.deleted") {
      const discordId = str(m.discord_user_id) || str(m.discordUserId);
      const plan = esPlanValido(m.plan) ? m.plan : null;
      if (discordId) {
        await guardarSub(env, discordId, { plan, status: "canceled", until: periodEnd(obj) });
      }
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("pagos/aviso:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: "error" }, { status: 500 });
  }
}
