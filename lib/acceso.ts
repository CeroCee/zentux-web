import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Entrada con Discord para la web y los programas: gratis, solo para miembros del servidor de Zentux. */
export const siteOrigin = process.env.SITE_ORIGIN || "https://zentux.gg";
export const guildId = "1340498266118295677";
export const inviteUrl = "https://discord.gg/KEWZHDQq6X";
export const clientId = process.env.AUTH_DISCORD_ID || "1451047829639397477";
export const redirectUri = `${siteOrigin}/api/entrar/callback`;
/** Dirección local donde escucha el programa abierto en el PC de quien entra. */
export const appCallback = "http://127.0.0.1:39137/discord/callback/";
export const apps = ["v7", "optimizer"] as const;
export type AppId = (typeof apps)[number];

export const discordApi = process.env.DISCORD_API_URL || "https://discord.com/api/v10";
export const authorizeUrl = process.env.DISCORD_AUTHORIZE_URL || "https://discord.com/oauth2/authorize";
export const sessionSeconds = 30 * 24 * 60 * 60;
// Época de sesión: súbela para invalidar todas las sesiones existentes y forzar re-entrada.
export const SESSION_EPOCH = 2;

export type User = { id: string; name: string; avatar: string | null };

export function clientSecret() {
  return String(process.env.AUTH_DISCORD_SECRET || "").trim();
}

const now = () => Math.floor(Date.now() / 1000);

function signature(kind: string, body: string) {
  const key = createHmac("sha256", clientSecret()).update("zentux-acceso-v1").digest();
  return createHmac("sha256", key).update(`${kind}.${body}`).digest("base64url");
}

/** Cada tipo de sello se firma aparte: uno no sirve en lugar de otro. */
export function seal(kind: "estado" | "ticket" | "sesion" | "refresh", data: object, seconds: number) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: now() + seconds })).toString("base64url");
  return `${body}.${signature(kind, body)}`;
}

export function open<T>(kind: "estado" | "ticket" | "sesion" | "refresh", token: unknown): (T & { exp: number }) | null {
  if (typeof token !== "string" || token.length > 4000 || !clientSecret()) return null;
  const [body, given] = token.split(".");
  if (!body || !given) return null;
  const a = Buffer.from(given);
  const b = Buffer.from(signature(kind, body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T & { exp: number };
    // Las sesiones de una época anterior dejan de valer (fuerza re-entrada tras el lanzamiento del Plus).
    if (kind === "sesion" && (data as { epoch?: number }).epoch !== SESSION_EPOCH) return null;
    return data.exp > now() ? data : null;
  } catch {
    return null;
  }
}

export const randomId = () => randomBytes(18).toString("base64url");
export const challengeOf = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");
export const isChallenge = (value: string) => /^[A-Za-z0-9_-]{43}$/.test(value);
export const isApp = (value: string): value is AppId => (apps as readonly string[]).includes(value);

type DiscordUser = { id: string; username: string; global_name?: string | null; avatar?: string | null };

/** Cambia el código por la cuenta y comprueba si está en el servidor de Zentux. No guarda nada de Discord. */
export async function signInWithDiscord(code: string): Promise<{ user: User; member: boolean; refreshToken: string }> {
  const tokenResponse = await fetch(`${discordApi}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret(),
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenResponse.ok) throw new Error(`Discord token ${tokenResponse.status}`);
  const { access_token: accessToken, refresh_token: refreshToken } = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token?: string;
  };
  const headers = { authorization: `Bearer ${accessToken}` };

  const [userResponse, memberResponse] = await Promise.all([
    fetch(`${discordApi}/users/@me`, { headers }),
    fetch(`${discordApi}/users/@me/guilds/${guildId}/member`, { headers }),
  ]);
  if (!userResponse.ok) throw new Error(`Discord user ${userResponse.status}`);
  if (!memberResponse.ok && memberResponse.status !== 404) throw new Error(`Discord member ${memberResponse.status}`);

  const discord = (await userResponse.json()) as DiscordUser;
  return {
    member: memberResponse.ok,
    refreshToken: refreshToken || "",
    user: {
      id: discord.id,
      name: discord.global_name || discord.username,
      avatar: discord.avatar ? `https://cdn.discordapp.com/avatars/${discord.id}/${discord.avatar}.png?size=128` : null,
    },
  };
}
