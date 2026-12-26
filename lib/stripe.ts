/** Lo justo de Stripe, sin su librería: en Cloudflare cada kilo cuenta. */
const api = () => process.env.STRIPE_API_URL || "https://api.stripe.com";
const key = () => String(process.env.STRIPE_CLAVE || "").trim();

export const hayPagos = () => key().length > 0;

export class StripeError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(`Stripe ${status} ${code}`);
  }
}

type Value = string | number | boolean | undefined | { [key: string]: Value } | Value[];

/** Stripe quiere los datos anidados así: line_items[0][price]=... */
function form(data: { [key: string]: Value }, prefix = "", into = new URLSearchParams()) {
  for (const [name, value] of Object.entries(data)) {
    const path = prefix ? `${prefix}[${name}]` : name;
    if (value === undefined) continue;
    if (typeof value === "object") form(value as { [key: string]: Value }, path, into);
    else into.append(path, String(value));
  }
  return into;
}

export async function stripe<T>(method: "GET" | "POST", path: string, data: { [key: string]: Value } = {}, idempotency?: string): Promise<T> {
  const body = form(data);
  const response = await fetch(`${api()}/v1/${path}${method === "GET" && body.size ? `?${body}` : ""}`, {
    method,
    headers: {
      authorization: `Bearer ${key()}`,
      "stripe-version": "2026-05-27.dahlia",
      ...(method === "POST" ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotency ? { "idempotency-key": idempotency } : {}),
    },
    body: method === "POST" ? body : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const answer = (await response.json().catch(() => ({}))) as T & { error?: { code?: string; type?: string } };
  if (!response.ok) throw new StripeError(response.status, answer.error?.code ?? answer.error?.type ?? "desconocido");
  return answer;
}

export type Subscription = {
  id: string;
  status: string;
  created: number;
  customer: string;
  cancel_at_period_end: boolean;
  cancel_at: number | null;
  items: { data: { current_period_end: number; price: { id: string; lookup_key: string | null; metadata: Record<string, string> } }[] };
};
