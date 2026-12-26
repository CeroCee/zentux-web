import type { NextRequest } from "next/server";
import { reply } from "@/lib/pagos-ruta";
import { duenoDe, ponerAlDia } from "@/lib/planes";
import { hayPagos, stripe, StripeError } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/**
 * Stripe avisa de que algo cambió. No se cree nada de lo que trae: solo se toma el número del aviso, se le pide a Stripe con nuestra
 * llave y se mira cómo está de verdad ese cliente. Un aviso inventado no existe en Stripe y no hace nada.
 */
export async function POST(request: NextRequest) {
  if (!hayPagos()) return reply({ error: "cerrado" }, 503);
  const text = await request.text();
  let id: unknown;
  try {
    id = text.length < 500_000 ? (JSON.parse(text) as { id?: unknown }).id : null;
  } catch {
    id = null;
  }
  if (typeof id !== "string" || !/^evt_[A-Za-z0-9]{8,80}$/.test(id)) return reply({ error: "datos" }, 400);
  try {
    const event = await stripe<{ data: { object: { customer?: string | null } } }>("GET", `events/${id}`);
    const cliente = event.data.object.customer;
    const user = cliente ? await duenoDe(cliente) : null;
    if (cliente && user) await ponerAlDia(user, cliente);
    return reply({ recibido: true });
  } catch (error) {
    if (error instanceof StripeError && error.status === 404) return reply({ error: "datos" }, 400);
    console.error(JSON.stringify({ at: "aviso", message: String(error).slice(0, 200) }));
    // Con un error, Stripe lo vuelve a intentar más tarde.
    return reply({ error: "error" }, 500);
  }
}
