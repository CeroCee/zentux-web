import { getCloudflareContext } from "@opennextjs/cloudflare";
import { type NextRequest, NextResponse } from "next/server";
import { open, type User } from "@/lib/acceso";
import { leerSub, planFrases, subActivo, type PlusEnv } from "@/lib/plus";

export const dynamic = "force-dynamic";

/** Estado del Plus del usuario, leído de KV (sin servidor de licencias). Lo usa la página /plus. */
export async function GET(request: NextRequest) {
  const session = open<{ user: User }>("sesion", request.cookies.get("zx_sesion")?.value);
  const headers = { "cache-control": "no-store" };
  if (!session) {
    return NextResponse.json({ active: false, plan: null, frasesDia: 0 }, { headers });
  }
  const env = getCloudflareContext().env as unknown as PlusEnv;
  const sub = await leerSub(env, session.user.id);
  const active = subActivo(sub);
  const plan = active ? sub!.plan : null;
  return NextResponse.json({ active, plan, frasesDia: plan ? planFrases(plan) : 0 }, { headers });
}
