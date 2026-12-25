"use client";

import { createContext, useContext, type ReactNode } from "react";
import { langNames, langs, localPath, type Lang } from "@/lib/idiomas";
import { texts } from "@/lib/textos";

const LangContext = createContext<Lang>("es");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export const useTexts = () => texts[useLang()];

/** Se ve el código (ES) y al tocarlo se abre la lista del sistema. */
export function LanguagePicker() {
  const lang = useLang();
  const t = texts[lang];

  const change = (next: Lang) => {
    try {
      localStorage.setItem("zx_idioma", next);
    } catch {
      // Sin almacenamiento la elección vale solo para esta visita.
    }
    const path = window.location.pathname.replace(/^\/(en|pt)(?=\/|$)/, "").replace(/\/$/, "") || "/";
    window.location.assign(localPath(next, path) + window.location.search);
  };

  return (
    <label className="z-lang">
      <span aria-hidden="true">{lang.toUpperCase()}</span>
      <svg width="9" height="6" viewBox="0 0 9 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1 1l3.5 3.5L8 1" />
      </svg>
      <select aria-label={t.language} value={lang} onChange={(event) => change(event.target.value as Lang)}>
        {langs.map((code) => (
          <option key={code} value={code} lang={code}>
            {langNames[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
