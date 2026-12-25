import type { Lang } from "./idiomas";

export type Mensaje = { de: "persona" | "ia"; texto: string };

export const maxPregunta = 500;

/** Sin tildes ni signos, para buscar palabras en los tres idiomas. */
export const words = (text: string) =>
  ` ${text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ")} `;

/** El idioma de la pregunta, que puede no ser el de la página. Si no está claro, manda la página. */
export function idiomaDe(text: string, page: Lang): Lang {
  const clean = words(text);
  const count = (list: string) => list.split(" ").filter((word) => clean.includes(` ${word} `)).length;
  const score: Record<Lang, number> = {
    es: count("como que el la los las un una es en mi para por con donde cual quien puedo pongo hago uso quiero tengo cambio funciona no se y del al fondo tecla hola") + (/[ñ¿¡]/i.test(text) ? 2 : 0),
    en: count("how what the is are do does can i my to in it a of where who why when with change use set put not work hello hi and key background"),
    pt: count("como que o a os as um uma e em meu minha para por com onde qual quem posso eu uso quero tenho mudo funciona nao voce do da no na ao fundo coloco ola") + (/[ãõ]/i.test(text) || clean.includes(" voce ") ? 2 : 0),
  };
  const best = Math.max(...Object.values(score));
  return score[page] === best ? page : (Object.keys(score) as Lang[]).find((lang) => score[lang] === best)!;
}

const aboutZentux = /zentux|autoclick|optimi[zs]er|\bv ?[67]\b/;
const aboutInstalling =
  /antivir|\baviso|warning|\balerta|defender|smartscreen|peligros|perigos|dangerous|unsafe|insegur|\bsafe\b|\bsegur|instal|como (la |lo |o |a )?(descarg|baix)|how (do|can|to).* download|bloque|\bblock|no (me )?(deja|permite) (abrir|descargar|instalar|ejecutar)|nao (me )?deixa|(wont|won t|can t|cant) (open|download|install|run)|protegi|protected your pc|editor desconocido|unknown publisher|ejecutar de todas|run anyway/;
const aboutVirus = /virus|troyan|trojan|malware/;
const onThisPc = /zentux|\bapps?\b|archivo|arquivo|\bfile|descarg|download|baix|\bpc\b|windows|chrome|tiene|\btem\b|has a|have|dice|diz|says|sale|detect|\bit\b/;
const uninstalling = /desinstal|uninstall/;
const otherPrograms = /fortnite|minecraft|valorant|steam|spotify|photoshop|office|\bgta\b|driver|python|java\b|bloxshade|shader/;

/** La pregunta va de instalar Zentux o de los avisos de Windows: la respuesta lleva los dibujos. */
export function needsInstallGuide(question: string) {
  const clean = words(question);
  const asks = aboutInstalling.test(clean) || (aboutVirus.test(clean) && onThisPc.test(clean));
  return asks && !uninstalling.test(clean) && (aboutZentux.test(clean) || !otherPrograms.test(clean));
}
