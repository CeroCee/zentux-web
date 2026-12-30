const releases = "https://github.com/CeroCee/CeroCee-zentuxoptimizer-releases/releases/latest/download";

export type CatalogItem = {
  id: "v7" | "optimizer" | "macro" | "v6" | "cursor";
  name: string;
  box: string;
  /** Color del hilo mientras pasa por este producto. */
  thread: string;
  /** Fondo de la página mientras se ve este producto. */
  tone: string;
  /** Pide entrar con Discord y ser miembro del servidor. */
  discord?: boolean;
  /** El enlace que ve el visitante: pasa por zentux.gg. null: todavía no hay instalador. */
  download: string | null;
  /** De dónde sale el archivo de verdad. No se muestra; solo lo usa el servidor para servirlo. */
  source?: string;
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
    discord: true,
    version: "1.2.0",
    download: "/d/v7",
    source: "https://github.com/CeroCee/zentux-releases1/releases/download/v1.2.0/Zentux.v7.exe",
  },
  {
    id: "optimizer",
    name: "Zentux Optimizer Pro",
    box: "/cajas/optimizer.webp",
    thread: "#e0588f",
    tone: "#2c1621",
    discord: true,
    version: "1.0.81",
    download: "/d/optimizer",
    source: "https://raw.githubusercontent.com/CeroCee/zentux-releases1/main/optimizer-v1.0.81/Zentux.Optimizer.exe",
    video: "/videos/zentux-optimizer-showcase.mp4",
  },
  {
    id: "macro",
    name: "Zentux Macro",
    box: "/cajas/macro.webp",
    thread: "#2f74e8",
    tone: "#121d33",
    download: null,
  },
  {
    id: "v6",
    name: "Zentux v6",
    box: "/cajas/v6.webp",
    thread: "#a9774a",
    tone: "#271d15",
    download: "/d/v6",
    source: `${releases}/Zentux.v6.exe`,
  },
  {
    id: "cursor",
    name: "Zentux Cursor",
    box: "/cajas/cursor.webp",
    thread: "#7fb52b",
    tone: "#19230f",
    download: "/d/cursor",
    source: `${releases}/Cursorv3Setup.exe`,
  },
];

/** Páginas propias de cada programa. */
export const slugs: Partial<Record<CatalogItem["id"], string>> = {
  v7: "zentux-v7",
  optimizer: "zentux-optimizer",
  macro: "zentux-recorder",
};
