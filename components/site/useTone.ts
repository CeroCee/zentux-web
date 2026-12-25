"use client";

import { useEffect } from "react";

/** Tiñe el fondo de la página con el tono del producto que está en el centro de la pantalla. */
export function useTone(active: unknown) {
  useEffect(() => {
    const root = document.documentElement;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const tone = (entry.target as HTMLElement).dataset.tone ?? "";
          if (entry.isIntersecting) root.style.setProperty("--fondo", tone);
          else if (root.style.getPropertyValue("--fondo") === tone) root.style.removeProperty("--fondo");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      root.style.removeProperty("--fondo");
    };
  }, [active]);
}
