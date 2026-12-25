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
  /** Pide entrar con Discord y ser miembro del servidor. */
  discord?: boolean;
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
      "Al abrirla, pulsa M para ver los controles.",
      "Modos Mantener y Alternar, con la tecla o el botón del mouse que elijas.",
      "Filtro para que solo haga clic en las aplicaciones que elijas.",
      "Modo Ahorro para que cargue menos el PC mientras juegas.",
      "Un perfil para cada juego, y perfiles que puedes compartir.",
    ],
    discord: true,
    version: "1.0.96",
    download: "https://raw.githubusercontent.com/CeroCee/zentux-releases1/main/v1.0.96/Zentux.v7.exe",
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
    discord: true,
    version: "1.0.81",
    download: "https://raw.githubusercontent.com/CeroCee/zentux-releases1/main/optimizer-v1.0.81/Zentux.Optimizer.exe",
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
      "También será gratis cuando salga.",
    ],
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
    details: ["Autoclick básico para tareas simples.", "No pide pago ni cuenta."],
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
    details: ["Cursores personalizados para tus juegos.", "Perfiles guardados y configuración rápida.", "No pide pago ni cuenta."],
    download: `${releases}/Cursorv3Setup.exe`,
  },
];
