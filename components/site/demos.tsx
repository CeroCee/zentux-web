import type { ReactNode } from "react";
import type { CatalogItem } from "@/lib/catalog";
import type { Texts } from "@/lib/textos";
import { ClickDemo } from "./ClickDemo";
import { CursorDemo } from "./CursorDemo";

export const demos: Partial<Record<CatalogItem["id"], { title: (t: Texts) => string; element: ReactNode }>> = {
  v7: { title: (t) => t.click.title, element: <ClickDemo /> },
  cursor: { title: (t) => t.cursor.title, element: <CursorDemo /> },
};
