import { type NextRequest, NextResponse } from "next/server";
import { open, siteOrigin, type User } from "@/lib/acceso";
import { esPlanValido, lookupDe, stripeReq } from "@/lib/plus";

export const dynamic = "force-dynamic";

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Crea el pago del plan en Stripe, ligado a la cuenta de Discord del usuario. Todo en el worker. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return reply({ error: "Solicitud no permitida." }, 403);
  }

  const session = open<{ user: User }>("sesion", request.cookies.get("zx_sesion")?.value);
  if (!session) return reply({ error: "Entra con Discord primero." }, 401);

  const body = (await request.json().catch(() => ({}))) as { plan?: unknown };
  const plan = String(body?.plan || "").trim().toLowerCase();
  if (!esPlanValido(plan)) return reply({ error: "Plan inválido." }, 400);

  if (!process.env.STRIPE_SECRET_KEY) return reply({ error: "Los pagos no están configurados aún." }, 503);

  try {
    const prices = (await stripeReq("prices", "GET", { "lookup_keys[0]": lookupDe(plan), active: "true", limit: "1" })) as {
      data?: Array<{ id?: string }>;
    };
    const priceId = prices.data?.[0]?.id;
    if (!priceId) return reply({ error: "Ese plan no está disponible ahora." }, 503);

    const discordId = session.user.id;
    const checkout = (await stripeReq("checkout/sessions", "POST", {
      mode: "subscription",
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      client_reference_id: discordId,
      "metadata[plan]": plan,
      "metadata[discord_user_id]": discordId,
      "subscription_data[metadata][plan]": plan,
      "subscription_data[metadata][discord_user_id]": discordId,
      allow_promotion_codes: "true",
      success_url: `${siteOrigin}/?plus=ok`,
      cancel_url: `${siteOrigin}/?plus=no`,
    })) as { url?: string };

    if (!checkout.url) return reply({ error: "No se pudo iniciar el pago." }, 502);
    return reply({ checkoutUrl: checkout.url });
  } catch (error) {
    console.error("plus/checkout:", error instanceof Error ? error.message : String(error));
    return reply({ error: "No se pudo iniciar el pago. Intenta de nuevo." }, 503);
  }
}
