import { authenticatedAccountRequest } from "@/lib/account-api";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "Solicitud no permitida." }, { status: 403 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { plan?: unknown };
    const plan = String(body?.plan || "").trim().toLowerCase();
    if (!["basico", "plus", "pro"].includes(plan)) {
      return Response.json({ error: "Plan inválido." }, { status: 400 });
    }
    const result = await authenticatedAccountRequest(request, "/api/web/plus/checkout", { plan });
    result.response.headers.set("Cache-Control", "no-store");
    return result.response;
  } catch {
    return Response.json({ error: "No se pudo iniciar el pago. Intenta de nuevo más tarde." }, { status: 503 });
  }
}
