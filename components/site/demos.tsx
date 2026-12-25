import type { ReactNode } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { ClickDemo } from "./ClickDemo";
import { CursorDemo } from "./CursorDemo";
import { MacroDemo } from "./MacroDemo";

export const demos: Partial<Record<CatalogItem["id"], { title: string; element: ReactNode }>> = {
  v7: { title: "Pruébalo: cada clic es una puntada", element: <ClickDemo /> },
  macro: { title: "Pruébalo: tú lo haces una vez y se repite solo", element: <MacroDemo /> },
  cursor: { title: "Pruébalo: elige un cursor de ejemplo y muévelo por aquí", element: <CursorDemo /> },
};
