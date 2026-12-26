import { NextResponse, type NextRequest } from "next/server";
import { fallo, pedido, reply } from "@/lib/pagos-ruta";
import { comprar, isPlan } from "@/lib/planes";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const input = await pedido(request);
    if (input instanceof NextResponse) return input;
    if (!isPlan(input.body.plan)) return reply({ error: "datos" }, 400);
    return reply({ url: await comprar(input.user, input.body.plan, input.lang, input.volver) });
  } catch (error) {
    return fallo(error);
  }
}
