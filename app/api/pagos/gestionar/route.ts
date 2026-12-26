import { NextResponse, type NextRequest } from "next/server";
import { fallo, pedido, reply } from "@/lib/pagos-ruta";
import { gestionar, leerFicha } from "@/lib/planes";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const input = await pedido(request);
    if (input instanceof NextResponse) return input;
    const ficha = await leerFicha(input.user.id);
    return ficha?.cliente ? reply({ url: await gestionar(ficha.cliente, input.lang, input.volver) }) : reply({ error: "sin-plan" }, 404);
  } catch (error) {
    return fallo(error);
  }
}
