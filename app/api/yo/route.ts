import { NextResponse, type NextRequest } from "next/server";
import { open, siteOrigin, type User } from "@/lib/acceso";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const session = open<{ user: User }>("sesion", request.cookies.get("zx_sesion")?.value);
  return NextResponse.json({ user: session?.user ?? null }, { headers: { "cache-control": "no-store" } });
}

/** Cerrar sesión en la web. */
export function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== siteOrigin) return NextResponse.json({ error: "origen" }, { status: 403 });
  const response = NextResponse.json({ user: null });
  response.cookies.delete("zx_sesion");
  response.cookies.delete("zx_hay");
  return response;
}
