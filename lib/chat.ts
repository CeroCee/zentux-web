export type Mensaje = { de: "persona" | "ia"; texto: string };

export const maxPregunta = 500;

/** Sin tildes ni signos, para buscar palabras en los tres idiomas. */
export const words = (text: string) =>
  ` ${text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ")} `;

const aboutZentux = /zentux|autoclick|optimi[zs]er|\bv ?[67]\b/;
const aboutInstalling =
  /antivir|\baviso|warning|\balerta|defender|smartscreen|peligros|perigos|dangerous|unsafe|insegur|\bsafe\b|\bsegur|instal|como (la |lo |o |a )?(descarg|baix)|how (do|can|to).* download|bloque|\bblock|no (me )?(deja|permite) (abrir|descargar|instalar|ejecutar)|nao (me )?deixa|(wont|won t|can t|cant) (open|download|install|run)|protegi|protected your pc|editor desconocido|unknown publisher|ejecutar de todas|run anyway/;
const aboutVirus = /virus|troyan|trojan|malware/;
const onThisPc = /zentux|\bapps?\b|archivo|arquivo|\bfile|descarg|download|baix|\bpc\b|windows|chrome|tiene|\btem\b|has a|have|dice|diz|says|sale|detect|\bit\b/;
const otherPrograms = /fortnite|minecraft|valorant|steam|spotify|photoshop|office|\bgta\b|driver|python|java\b|bloxshade|shader/;

/** La pregunta va de instalar Zentux o de los avisos de Windows: la respuesta lleva los dibujos. */
export function needsInstallGuide(question: string) {
  const clean = words(question);
  const asks = aboutInstalling.test(clean) || (aboutVirus.test(clean) && onThisPc.test(clean));
  return asks && (aboutZentux.test(clean) || !otherPrograms.test(clean));
}
