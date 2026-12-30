import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";
import { open, siteOrigin, type User } from "@/lib/acceso";
import { isLang, localPath } from "@/lib/idiomas";
import { stripeReq } from "@/lib/plus";
import { cloudPlans, GB, type CloudStatus } from "@/lib/cloud";
import { startCloud, syncCloud } from "@/lib/cloud-billing";
import { carpeta, ocupado, reply, type NubeEnv } from "@/nube/musica";
import { capacity } from "@/nube/cuota";

export const dynamic = "force-dynamic";

async function handle(request: NextRequest) {
  const post = request.method === "POST";
  if (post && request.headers.get("origin") !== new URL(request.url).origin) return reply({}, 403);
  const session = open<{ user: User }>("sesion", request.cookies.get("zx_sesion")?.value);
  if (!session) return reply({}, 401);
  const user = session.user.id;
  const { MUSICA: bucket, NUBE } = getCloudflareContext().env as unknown as NubeEnv;
  if (!bucket) return reply({}, 503);
  if (NUBE && !(await NUBE.limit({ key: "cloud-web-" + user })).success) return reply({}, 429);
  try {
    if (!post) {
      const [{ record }, used] = await Promise.all([
        syncCloud(bucket, user), ocupado(bucket, carpeta(user) + "/a/"),
      ]);
      const limit = capacity(record);
      const status: CloudStatus = {
        used, limit, plan: limit > GB ? record.plan : undefined,
        interval: record.interval, managed: Boolean(record.subscription),
        ends: record.until, canceling: record.canceling, pending: Boolean(record.checkout),
      };
      return reply(status);
    }
    const body = await request.json().catch(() => null);
    if (!isLang(body?.lang)) return reply({}, 400);
    if (body.action === "manage") {
      const { record } = await syncCloud(bucket, user);
      if (!record.customer) return reply({}, 409);
      const portal = await stripeReq("billing_portal/sessions", "POST", {
        customer: record.customer, return_url: siteOrigin + localPath(body.lang, "/cloud"),
      });
      return reply({ url: portal.url });
    }
    const plan = cloudPlans.find(p => p.id === body.plan);
    if (!plan || !["month", "year"].includes(body.interval)) return reply({}, 400);
    const url = await startCloud(bucket, user, body.lang, plan, body.interval);
    return reply({ url });
  } catch (error) {
    console.error("cloud", error instanceof Error ? error.message.slice(0, 60) : "error");
    return reply({}, 503);
  }
}

export { handle as GET, handle as POST };
