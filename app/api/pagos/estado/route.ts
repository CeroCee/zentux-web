import { NextResponse, type NextRequest } from "next/server";
import { fallo, pedido, reply } from "@/lib/pagos-ruta";
import { leerFicha, resumen } from "@/lib/planes";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const input = await pedido(request);
    if (input instanceof NextResponse) return input;
    return reply({ nombre: input.user.name, ...resumen(await leerFicha(input.user.id, true)) });
  } catch (error) {
    return fallo(error);
  }
}
