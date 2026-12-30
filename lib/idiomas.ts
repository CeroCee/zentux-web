export const langs = ["es", "en", "pt"] as const;
export type Lang = (typeof langs)[number];

export const isLang = (value: unknown): value is Lang => langs.includes(value as Lang);

export const langNames: Record<Lang, string> = { es: "Español", en: "English", pt: "Português" };
export const htmlLang: Record<Lang, string> = { es: "es", en: "en", pt: "pt-BR" };
export const ogLocale: Record<Lang, string> = { es: "es_US", en: "en_US", pt: "pt_BR" };

/** El español conserva las direcciones de siempre; los demás van en /en y /pt. */
export function localPath(lang: Lang, path: string) {
  if (lang === "es") return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Las mismas páginas en los otros idiomas, para que Google enseñe a cada uno la suya. */
export function alternates(lang: Lang, path: string) {
  const url = (l: Lang) => `https://zentux.gg${localPath(l, path)}`;
  return { canonical: url(lang), languages: { es: url("es"), en: url("en"), "pt-BR": url("pt"), "x-default": url("en") } };
}

/**
 * Solo en las direcciones en español: manda a cada persona a su idioma antes de pintar nada.
 * Manda lo que eligió en el selector; si no, el navegador; si no es ninguno de los tres, inglés.
 * Los buscadores no se mueven, para que puedan leer las tres versiones.
 */
export const redirectScript = `(function(){try{
var s=null;try{s=localStorage.getItem("zx_idioma")}catch(e){}
var l=s;
if(!l){
if(/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse/i.test(navigator.userAgent))return;
var m={es:"es",ca:"es",gl:"es",eu:"es",pt:"pt",en:"en"},n=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
for(var i=0;i<n.length&&!l;i++)l=m[n[i].slice(0,2).toLowerCase()];
l=l||"en"}
var p=location.pathname.replace(/\\/$/,"");
if((l==="en"||l==="pt")&&/^(|\\/cloud|\\/plus|\\/entrar|\\/instalar|\\/products(\\/[a-z0-9-]+)?)$/.test(p))location.replace("/"+l+p+location.search+location.hash)
}catch(e){}})()`;
