// Las dos páginas de lo compartido: /m/<codigo> para cualquiera y /reportes solo para el dueño de Zentux.
import { randomBytes } from "node:crypto";
import { open, siteOrigin, type User } from "@/lib/acceso";
import { decidir, esCodigo, leer, pendientes, portada, reportar, type Compartida } from "./compartir";
import { esHuella, reply, type NubeEnv } from "./musica";

type Lang = "es" | "en" | "pt";
const textos = {
  es: {
    de: "de", canciones: (n: number) => (n === 1 ? "1 canción" : `${n} canciones`), abrir: "Abrir en Zentux", descargar: "Descargar Zentux",
    como: "¿No se abre? En Zentux entra en Mi música, pulsa el botón de enlace y escribe este código:", plan: "Para escucharla hace falta Zentux Plus.",
    audio: "Se escucha completa dentro de Zentux.", lista: "Suenan las que ya tengas; las demás se abren en Spotify o YouTube.",
    reportar: "Reportar", porque: "¿Qué pasa con esta playlist?", derechos: "Es mi música y no di permiso", ofensivo: "Es ofensiva", otro: "Otra cosa",
    detalle: "Cuéntanos más (opcional)", contacto: "Tu correo o Discord, por si hace falta preguntarte (opcional)", enviar: "Enviar reporte", gracias: "Gracias. Lo revisaremos.", fallo: "No se pudo enviar. Prueba otra vez en un rato.",
    no: "Esta playlist ya no está", noTexto: "Quien la compartió dejó de hacerlo, o el enlace no está completo.", inicio: "Ir a Zentux", copiar: "Copiar", copiado: "Copiado",
  },
  en: {
    de: "by", canciones: (n: number) => (n === 1 ? "1 song" : `${n} songs`), abrir: "Open in Zentux", descargar: "Download Zentux",
    como: "Doesn't open? In Zentux go to My music, press the link button and type this code:", plan: "Listening needs Zentux Plus.",
    audio: "Plays in full inside Zentux.", lista: "Songs you already have will play; the rest open in Spotify or YouTube.",
    reportar: "Report", porque: "What's wrong with this playlist?", derechos: "It's my music and I didn't give permission", ofensivo: "It's offensive", otro: "Something else",
    detalle: "Tell us more (optional)", contacto: "Your email or Discord, in case we need to ask (optional)", enviar: "Send report", gracias: "Thank you. We'll review it.", fallo: "It couldn't be sent. Try again in a while.",
    no: "This playlist is gone", noTexto: "Its owner stopped sharing it, or the link is incomplete.", inicio: "Go to Zentux", copiar: "Copy", copiado: "Copied",
  },
  pt: {
    de: "de", canciones: (n: number) => (n === 1 ? "1 música" : `${n} músicas`), abrir: "Abrir no Zentux", descargar: "Baixar o Zentux",
    como: "Não abre? No Zentux entre em Minha música, aperte o botão de link e digite este código:", plan: "Para ouvir é preciso o Zentux Plus.",
    audio: "Toca completa dentro do Zentux.", lista: "Tocam as que você já tem; as outras abrem no Spotify ou no YouTube.",
    reportar: "Denunciar", porque: "O que há de errado com esta playlist?", derechos: "É minha música e eu não dei permissão", ofensivo: "É ofensiva", otro: "Outra coisa",
    detalle: "Conte mais (opcional)", contacto: "Seu e-mail ou Discord, caso a gente precise perguntar (opcional)", enviar: "Enviar denúncia", gracias: "Obrigado. Vamos analisar.", fallo: "Não deu para enviar. Tente de novo daqui a pouco.",
    no: "Esta playlist não está mais aqui", noTexto: "Quem compartilhou deixou de fazer isso, ou o link está incompleto.", inicio: "Ir para a Zentux", copiar: "Copiar", copiado: "Copiado",
  },
};

const seguro = (text: string) => text.replace(/[&<>"']/g, (letra) => `&#${letra.charCodeAt(0)};`);
const estilo = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#1b1b1e;color:#f2f0eb;font:16px/1.5 -apple-system,"SF Pro Text","Inter Variable",Inter,"Segoe UI",sans-serif;letter-spacing:-.011em;-webkit-font-smoothing:antialiased}
a{color:inherit}header{border-bottom:1px solid #3a3a40}.w{width:min(100% - 40px,760px);margin-inline:auto}header .w{height:68px;display:flex;align-items:center;gap:10px}header a{display:flex;align-items:center;gap:10px;font-weight:600;font-size:20px;text-decoration:none}
main{padding:48px 0 72px}h1{margin:0;font-size:clamp(30px,6vw,46px);line-height:1.08;letter-spacing:-.03em;text-wrap:balance;overflow-wrap:anywhere}.g{color:#a9a7a6}p{margin:0}
.top{display:flex;gap:28px;align-items:center}.top>div{min-width:0}.top .g{margin-top:10px}.cover{width:168px;height:168px;border-radius:18px;background:#242428;flex:none;object-fit:cover;display:grid;place-items:center}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:8px;border:0;background:#f2f0eb;color:#1b1b1e;font-family:inherit;font-size:16px;font-weight:600;line-height:1.2;letter-spacing:inherit;text-decoration:none;cursor:pointer}.b[hidden]{display:none}.b.s{background:#2e2e33;color:#f2f0eb}.b.r{background:#d3202a;color:#fff}
.acc{display:flex;flex-wrap:wrap;gap:10px;margin:30px 0 14px}.cod{display:flex;align-items:center;gap:10px;margin-top:10px}.cod b{font-size:20px;letter-spacing:.01em;user-select:all}.cod button{min-height:36px;padding:0 14px;font-size:14px}
ol{list-style:none;margin:36px 0 0;padding:0;border-top:1px solid #3a3a40}li{display:flex;align-items:center;gap:14px;padding:11px 0;border-bottom:1px solid #2b2b30}li span{color:#a9a7a6;width:24px;text-align:right;font-variant-numeric:tabular-nums;flex:none}li div{min-width:0;overflow-wrap:anywhere}
details{margin-top:36px}summary{color:#a9a7a6;cursor:pointer;width:max-content}form{display:grid;gap:14px;margin-top:16px;max-width:480px}fieldset{border:0;margin:0;padding:0;display:grid;gap:8px}legend{padding:0 0 8px;font-weight:600}label{display:flex;gap:10px;align-items:center}label.c{display:grid;gap:6px}input[type=radio]{accent-color:#d3202a;width:18px;height:18px;margin:0}
textarea,input[type=text]{width:100%;background:#242428;border:1px solid #3a3a40;border-radius:8px;color:inherit;font:inherit;padding:11px 13px}.caja{background:#242428;border:1px solid #3a3a40;border-radius:16px;padding:22px;margin-top:18px}.caja h2{margin:0;font-size:20px;overflow-wrap:anywhere}.caja ul{margin:14px 0;padding-left:20px}.caja li{display:list-item;border:0;padding:3px 0;overflow-wrap:anywhere}
:focus-visible{outline:2px solid #f2f0eb;outline-offset:3px}@media(max-width:560px){.top{flex-direction:column;align-items:flex-start;gap:22px}main{padding-top:32px}.acc .b{flex:1 1 100%}}`;

function pagina(lang: string, titulo: string, cuerpo: string, extra: { cabeza?: string; script?: string; status?: number; indexar?: boolean } = {}) {
  const nonce = randomBytes(12).toString("base64");
  return new Response(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${seguro(titulo)}</title><meta name="robots" content="noindex"><link rel="icon" href="/icon-48.png">${extra.cabeza ?? ""}<style nonce="${nonce}">${estilo}</style></head><body><header><div class="w"><a href="/"><img src="/carrete.webp" alt="" width="26" height="31">Zentux</a></div></header><main class="w">${cuerpo}</main>${extra.script ? `<script nonce="${nonce}">${extra.script}</script>` : ""}</body></html>`,
    {
      status: extra.status ?? 200,
      headers: {
        "content-type": "text/html; charset=utf-8", "cache-control": "no-store", vary: "accept-language", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin",
        "content-security-policy": `default-src 'none'; img-src 'self'; style-src 'nonce-${nonce}'; style-src-attr 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
      },
    },
  );
}

function idioma(request: Request): Lang {
  const primero = (request.headers.get("accept-language") ?? "es").slice(0, 2).toLowerCase();
  return primero === "pt" ? "pt" : primero === "es" || primero === "ca" || primero === "gl" ? "es" : "en";
}

const mismoSitio = (request: Request) => [siteOrigin, new URL(request.url).origin].includes(request.headers.get("origin") ?? "");

/** /m/<codigo>, su portada y su botón de reportar. Sin entrar. */
export async function verCompartida(request: Request, env: NubeEnv, partes: string[]): Promise<Response> {
  const lang = idioma(request);
  const t = textos[lang];
  const codigo = (partes[0] ?? "").toLowerCase();
  const quien = `ip:${request.headers.get("cf-connecting-ip") ?? ""}`;
  if (env.NUBE && !(await env.NUBE.limit({ key: quien })).success) return reply({ error: "ritmo" }, 429);
  const deposito = env.MUSICA;
  const c = deposito && esCodigo(codigo) ? await leer(deposito, codigo) : null;

  if (partes[1]) {
    if (!deposito || !c || partes.length > 2) return reply({ error: "falta" }, 404);
    if (partes[1] === "reportar") return request.method === "POST" && mismoSitio(request) ? reportar(request, env, deposito, c, quien) : reply({ error: "metodo" }, 405);
    const [huella, tipo] = partes[1].split(".");
    return esHuella(huella) && tipo === "png" ? portada(deposito, c, huella) : reply({ error: "falta" }, 404);
  }

  const inicio = lang === "es" ? "/" : `/${lang}`;
  if (!c || c.quitada) return pagina(lang, `${t.no} | Zentux`, `<h1>${t.no}</h1><p class="g" style="margin-top:14px">${t.noTexto}</p><div class="acc"><a class="b" href="${inicio}">${t.inicio}</a></div>`, { status: 404 });

  const titulo = `${c.nombre} ${t.de} ${c.creador}`;
  const foto = c.canciones.find((item) => item.p)?.p;
  const imagen = foto ? `/m/${c.codigo}/${foto}.png` : "/icon-192.png";
  const cuenta = t.canciones(c.canciones.length);
  const cabeza = `<meta property="og:title" content="${seguro(titulo)}"><meta property="og:description" content="${cuenta}. Zentux"><meta property="og:image" content="${siteOrigin}${imagen}"><meta property="og:url" content="${siteOrigin}/m/${c.codigo}"><meta name="twitter:card" content="summary">`;
  const tapa = foto ? `<img class="cover" src="${imagen}" alt="" width="168" height="168">` : `<div class="cover"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#a9a7a6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></div>`;
  const radio = (id: string, text: string) => `<label><input type="radio" name="motivo" value="${id}" required>${text}</label>`;
  const cuerpo = `<div class="top">${tapa}<div><h1>${seguro(c.nombre)}</h1><p class="g">${t.de} ${seguro(c.creador)}, ${cuenta}</p></div></div>
<div class="acc"><a class="b" href="zentux://m/${c.codigo}">${t.abrir}</a><a class="b s" href="${lang === "es" ? "" : `/${lang}`}/products/zentux-v7">${t.descargar}</a></div>
<p class="g">${c.modo === "audio" ? t.audio : t.lista} ${t.plan}</p>
<p class="g" style="margin-top:22px">${t.como}</p><div class="cod"><b id="cod">${c.codigo}</b><button class="b s" id="copiar" type="button">${t.copiar}</button></div>
<ol>${c.canciones.map((item, i) => `<li><span>${i + 1}</span><div>${seguro(item.n)}</div></li>`).join("")}</ol>
<details><summary>${t.reportar}</summary><form id="rep"><fieldset><legend>${t.porque}</legend>${radio("derechos", t.derechos)}${radio("ofensivo", t.ofensivo)}${radio("otro", t.otro)}</fieldset><label class="c">${t.detalle}<textarea name="texto" rows="3" maxlength="1000"></textarea></label><label class="c">${t.contacto}<input type="text" name="contacto" maxlength="120"></label><button class="b r">${t.enviar}</button><p id="res" role="status"></p></form></details>`;
  const script = `var c=document.getElementById("copiar");c.onclick=function(){navigator.clipboard.writeText(${JSON.stringify(c.codigo)}).then(function(){c.textContent=${JSON.stringify(t.copiado)}})};var f=document.getElementById("rep");f.onsubmit=function(e){e.preventDefault();var b=f.querySelector("button"),r=document.getElementById("res");b.disabled=true;fetch("/m/${c.codigo}/reportar",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(f)))}).then(function(x){if(!x.ok)throw 0;r.textContent=${JSON.stringify(t.gracias)};b.hidden=true}).catch(function(){r.textContent=${JSON.stringify(t.fallo)};b.disabled=false})}`;
  return pagina(lang, `${titulo} | Zentux`, cuerpo, { cabeza, script });
}

// ---- El panel del dueño

const nombres: Record<string, string> = { derechos: "Es su música y no dio permiso", ofensivo: "Es ofensiva", otro: "Otra cosa" };

export async function reportes(request: Request, env: NubeEnv): Promise<Response> {
  const cookie = /(?:^|;\s*)zx_sesion=([^;]+)/.exec(request.headers.get("cookie") ?? "")?.[1];
  const session = open<{ user: User }>("sesion", cookie ? decodeURIComponent(cookie) : null);
  if (!session) return pagina("es", "Reportes | Zentux", `<h1>Reportes</h1><p class="g" style="margin-top:14px">Entra con tu cuenta de Discord y vuelve a esta página.</p><div class="acc"><a class="b" href="/entrar">Entrar</a></div>`, { status: 401 });
  const duenos = String(process.env.DUENO_ID || "1256455715032399946").split(",").map((id) => id.trim()).filter(Boolean);
  if (!duenos.includes(session.user.id)) return pagina("es", "Zentux", `<h1>Esta página no es para tu cuenta</h1><div class="acc"><a class="b" href="/">Ir a Zentux</a></div>`, { status: 404 });
  const deposito = env.MUSICA;
  if (!deposito) return reply({ error: "cerrada" }, 503);

  if (request.method === "POST") {
    if (!mismoSitio(request)) return reply({ error: "origen" }, 403);
    const datos = await request.formData();
    const [codigo, accion] = [String(datos.get("codigo") ?? ""), String(datos.get("accion") ?? "")];
    if (!esCodigo(codigo) || !["dejar", "eliminar", "bloquear"].includes(accion)) return reply({ error: "datos" }, 400);
    await decidir(deposito, codigo, accion);
    return new Response(null, { status: 303, headers: { location: "/reportes", "cache-control": "no-store" } });
  }

  const buscada = (new URL(request.url).searchParams.get("c") ?? "").trim().toLowerCase().split("/").pop() ?? "";
  const lista = await pendientes(deposito);
  if (esCodigo(buscada) && !lista.some((item) => item.codigo === buscada)) lista.unshift({ c: await leer(deposito, buscada), codigo: buscada, reportes: [] });
  const caja = ({ c, codigo, reportes: suyos }: { c: Compartida | null; codigo: string; reportes: { motivo: string; texto: string; contacto: string; cuando: string }[] }) => {
    const boton = (accion: string, text: string, clase: string) => `<button class="b ${clase}" name="accion" value="${accion}">${text}</button>`;
    const quejas = suyos.map((r) => `<li>${nombres[r.motivo] ?? ""}${r.texto ? `: ${seguro(r.texto)}` : ""}${r.contacto ? ` (contacto: ${seguro(r.contacto)})` : ""} <span class="g" style="width:auto">${seguro(r.cuando.slice(0, 10))}</span></li>`).join("");
    const acciones = !c || c.quitada ? boton("dejar", "Quitar de la lista", "s") : `${boton("eliminar", "Eliminar playlist", "r")}${boton("bloquear", "Eliminar y no dejarle compartir más", "s")}${suyos.length ? boton("dejar", "Está bien, dejarla", "s") : ""}`;
    return `<section class="caja"><h2>${c ? seguro(c.nombre) : seguro(codigo)}</h2><p class="g">${c ? `de ${seguro(c.creador)} (Discord ${seguro(c.id)}). ${c.modo === "audio" ? `Comparte el audio y confirmó que tiene permiso el ${seguro(c.confirmo.slice(0, 10))}` : "Comparte solo la lista"}. ${c.quitada ? "Ya está eliminada." : ""}` : "Ya no existe."}</p>${quejas ? `<ul>${quejas}</ul>` : ""}${c ? `<details style="margin-top:12px"><summary>${c.canciones.length === 1 ? "Ver la canción" : `Ver las ${c.canciones.length} canciones`}</summary><ul>${c.canciones.map((item) => `<li>${seguro(item.n)}</li>`).join("")}</ul></details>` : ""}<form method="post" action="/reportes" style="display:flex;flex-wrap:wrap;max-width:none"><input type="hidden" name="codigo" value="${seguro(codigo)}">${acciones}</form></section>`;
  };
  return pagina("es", "Reportes | Zentux", `<h1>Reportes</h1><p class="g" style="margin-top:14px">${lista.length ? "Al eliminar una playlist deja de oírse en todas partes y sus canciones no se pueden volver a compartir." : "No hay ningún reporte pendiente."}</p>${lista.map(caja).join("")}<form method="get" action="/reportes" style="margin-top:36px"><label class="c">Buscar una playlist por su código o enlace<input type="text" name="c" maxlength="80" placeholder="gym-7k2mq"></label><button class="b s">Buscar</button></form>`);
}
