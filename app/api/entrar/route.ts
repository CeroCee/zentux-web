import { NextResponse, type NextRequest } from "next/server";
import { isLang, localPath } from "@/lib/idiomas";
import { authorizeUrl, clientId, clientSecret, isApp, isChallenge, randomId, redirectUri, seal, siteOrigin } from "@/lib/acceso";

export const dynamic = "force-dynamic";

/** Empieza la entrada con Discord. Con ?app y ?reto, al terminar vuelve al programa abierto. */
export function GET(request: NextRequest) {
  const app = request.nextUrl.searchParams.get("app") ?? "";
  const challenge = request.nextUrl.searchParams.get("reto") ?? "";
  const lang = request.nextUrl.searchParams.get("idioma");
  const idioma = isLang(lang) ? lang : undefined;
  const fromApp = Boolean(app || challenge);
  if (!clientSecret() || (fromApp && !(isApp(app) && isChallenge(challenge)))) {
    return NextResponse.redirect(`${siteOrigin}${localPath(idioma ?? "es", "/entrar")}?estado=error`);
  }

  const nonce = randomId();
  const url = new URL(authorizeUrl);
  url.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "identify guilds.members.read",
    // "consent" muestra la pantalla de Discord, donde se puede cambiar de cuenta.
    prompt: request.nextUrl.searchParams.has("cambiar") ? "consent" : "none",
    state: seal("estado", { nonce, idioma, ...(fromApp ? { app, challenge } : {}) }, 600),
  }).toString();

  const response = NextResponse.redirect(url);
  response.headers.set("cache-control", "no-store");
  response.cookies.set("zx_estado", nonce, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/entrar", maxAge: 600 });
  return response;
}
