const releases = "https://github.com/CeroCee/CeroCee-zentuxoptimizer-releases/releases/latest/download";

export type CatalogItem = {
  id: "v7" | "optimizer" | "macro" | "v6" | "cursor";
  name: string;
  box: string;
  /** Color del hilo mientras pasa por este producto. */
  thread: string;
  /** Fondo de la página mientras se ve este producto. */
  tone: string;
  /** Qué hace, en pocas palabras. */
  short: string;
  summary: string;
  details: string[];
  free: boolean;
  /** null: todavía no hay instalador. */
  download: string | null;
  version?: string;
  video?: string;
};

export const catalog: CatalogItem[] = [
  {
    id: "v7",
    name: "Zentux v7",
    box: "/cajas/v7.webp",
    thread: "#d3202a",
    tone: "#2b1215",
    short: "Hace clic por ti",
    summary: "Un autoclicker que se adapta a cómo juegas: mantén pulsado o alterna, con las teclas que tú elijas.",
    details: [
      "Modos Hold y Toggle, con teclas y botones del mouse configurables.",
      "Filtro para que solo haga clic en las aplicaciones que elijas.",
      "Modo Super Optimizado para reducir el impacto en los FPS.",
      "Perfiles que puedes exportar, importar y compartir.",
    ],
    free: false,
    version: "1.0.86",
    download: "https://raw.githubusercontent.com/CeroCee/zentux-releases1/main/v1.0.86/Zentux.v7.exe",
  },
  {
    id: "optimizer",
    name: "Zentux Optimizer Pro",
    box: "/cajas/optimizer.webp",
    thread: "#e0588f",
    tone: "#2c1621",
    short: "Prepara tu PC para jugar",
    summary: "Prepara Windows antes de jugar. Limpia, revisa la memoria y controla qué se abre al encender el PC.",
    details: [
      "Limpieza y revisión de RAM.",
      "Control de los programas de inicio.",
      "Preparación del equipo antes de abrir un juego.",
      "Diagnóstico del sistema.",
    ],
    free: false,
    download: `${releases}/zentux.optimizer.exe`,
    video: "/videos/zentux-optimizer-showcase.mp4",
  },
  {
    id: "macro",
    name: "Zentux Macro",
    box: "/cajas/macro.webp",
    thread: "#2f74e8",
    tone: "#121d33",
    short: "Repite lo que haces",
    summary: "Graba lo que haces con el mouse y el teclado, y lo repite por ti. Lo estamos terminando.",
    details: [
      "Graba acciones de mouse y teclado.",
      "Las repite con más control que una macro básica.",
      "Estará incluido en tu licencia cuando salga.",
    ],
    free: false,
    download: null,
  },
  {
    id: "v6",
    name: "Zentux v6",
    box: "/cajas/v6.webp",
    thread: "#a9774a",
    tone: "#271d15",
    short: "Autoclicker sencillo",
    summary: "El autoclicker sencillo. Lo descargas, lo abres y ya funciona.",
    details: ["Autoclick básico para tareas simples.", "No pide licencia, pago ni cuenta."],
    free: true,
    download: `${releases}/Zentux.v6.exe`,
  },
  {
    id: "cursor",
    name: "Zentux Cursor",
    box: "/cajas/cursor.webp",
    thread: "#7fb52b",
    tone: "#19230f",
    short: "Cambia tu cursor",
    summary: "Cambia el cursor en tus juegos y guarda tus favoritos en perfiles.",
    details: ["Cursores personalizados para tus juegos.", "Perfiles guardados y configuración rápida.", "No pide licencia, pago ni cuenta."],
    free: true,
    download: `${releases}/Cursorv3Setup.exe`,
  },
];

export const pricingPlans = [
  { id: "15-days", label: "15 días", price: "$1.79" },
  { id: "30-days", label: "30 días", price: "$3.58" },
  { id: "7-months", label: "7 meses", price: "$25" },
] as const;
