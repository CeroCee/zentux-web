"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { langNames, langs, localPath, type Lang } from "@/lib/idiomas";
import { texts } from "@/lib/textos";

const LangContext = createContext<Lang>("es");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export const useTexts = () => texts[useLang()];

export function LanguagePicker() {
  const lang = useLang();
  const t = texts[lang];

  const picker = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(e: Event) {
      const box = picker.current;
      if (box?.open && e.target instanceof Node && !box.contains(e.target)) box.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  const change = (next: Lang) => {
    try {
      localStorage.setItem("zx_idioma", next);
    } catch {
      // Sin almacenamiento la elección vale solo para esta visita.
    }
    const path = window.location.pathname.replace(/^\/(en|pt)(?=\/|$)/, "").replace(/\/$/, "") || "/";
    window.location.assign(localPath(next, path) + window.location.search + window.location.hash);
  };

  return (
    <details className="z-lang" ref={picker} onKeyDown={e => {
      if (e.key === "Escape" && e.currentTarget.open) {
        e.currentTarget.open = false;
        e.currentTarget.querySelector("summary")?.focus();
      }
    }}>
      <summary aria-label={t.language + " · " + langNames[lang]}>
        {lang.toUpperCase()}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m1 1 4 4 4-4" />
        </svg>
      </summary>
      <div className="z-languages">
        {langs.map(code => (
          <button type="button" key={code} lang={code} aria-pressed={code === lang}
            onClick={() => {
              if (picker.current) {
                picker.current.open = false;
                picker.current.querySelector("summary")?.focus();
              }
              if (code !== lang) change(code);
            }}>
            {langNames[code]}
            {code === lang && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
    </details>
  );
}
