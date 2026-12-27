import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { isLang, localPath, type Lang } from "@/lib/idiomas";
import { appCallback, open, seal, SESSION_EPOCH, sessionSeconds, signInWithDiscord, siteOrigin } from "@/lib/acceso";
import { guardarRefresh, type PlusEnv } from "@/lib/plus";

export const dynamic = "force-dynamic";

type State = { nonce: string; idioma?: Lang; app?: string; challenge?: string };

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const state = open<State>("estado", params.get("state"));
  const page = (estado: string) => {
    const url = new URL(localPath(isLang(state?.idioma) ? state.idioma : "es", "/entrar"), siteOrigin);
    url.searchParams.set("estado", estado);
    if (state?.app && state.challenge) {
      url.searchParams.set("app", state.app);
      url.searchParams.set("reto", state.challenge);
    }
    const response = NextResponse.redirect(url);
    response.headers.set("cache-control", "no-store");
    return response;
  };

  // El navegador que termina tiene que ser el mismo que empezó.
  if (!state || request.cookies.get("zx_estado")?.value !== state.nonce) return page("error");
  const code = params.get("code");
  if (!code) return page(params.get("error") === "access_denied" ? "cancelado" : "error");

  try {
    const { user, member, refreshToken } = await signInWithDiscord(code);
    if (!member) return page("no-miembro");

    // Guardamos el token de refresco para re-comprobar su membresía (baneo = fuera de las apps).
    try {
      const env = getCloudflareContext().env as unknown as PlusEnv;
      await guardarRefresh(env, user.id, refreshToken);
    } catch {}

    let response: NextResponse;
    if (state.app && state.challenge) {
      const url = new URL(appCallback);
      url.searchParams.set("ticket", seal("ticket", { user, app: state.app, challenge: state.challenge }, 120));
      response = NextResponse.redirect(url);
      response.headers.set("cache-control", "no-store");
      response.headers.set("referrer-policy", "no-referrer");
    } else {
      response = page("listo");
    }
    const cookie = { secure: true, sameSite: "lax", path: "/", maxAge: sessionSeconds } as const;
    response.cookies.set("zx_sesion", seal("sesion", { user, epoch: SESSION_EPOCH }, sessionSeconds), { ...cookie, httpOnly: true });
    // Aviso sin datos para que la web solo pregunte por la cuenta si hay una.
    response.cookies.set("zx_hay", "1", cookie);
    return response;
  } catch (error) {
    console.error(JSON.stringify({ event: "entrada_discord_fallo", message: error instanceof Error ? error.message : "desconocido" }));
    return page("error");
  }
}
