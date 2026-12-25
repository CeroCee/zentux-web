"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { localPath } from "@/lib/idiomas";
import { useLang, useTexts } from "./idioma";

/** Cuatro dibujos con lo que se ve en la pantalla; el botón que hay que tocar va marcado. */
export function InstallGuide({ small }: { small?: boolean }) {
  const { install: t } = useTexts();
  const drawings: ReactNode[] = [
    <div key="1" className="z-draw-file">
      <Image src="/icon-48.png" alt="" width={30} height={30} />
      <span>
        <strong>Zentux.v7.exe</strong>
        <small>{t.file}</small>
      </span>
      <b className="z-draw-here">{t.keep}</b>
    </div>,
    <div key="2" className="z-draw-blue">
      <strong>{t.blue}</strong>
      <span>{t.blueText}</span>
      <u className="z-draw-here">{t.more}</u>
      <div>
        <b>{t.no}</b>
      </div>
    </div>,
    <div key="3" className="z-draw-blue">
      <strong>{t.blue}</strong>
      <span>Zentux.v7.exe</span>
      <div>
        <b className="z-draw-here">{t.run}</b>
        <b>{t.no}</b>
      </div>
    </div>,
    <div key="4" className="z-draw-app">
      <Image src="/icon-96.png" alt="" width={46} height={46} />
      <b className="z-draw-here">{t.sign}</b>
    </div>,
  ];
  const Title = small ? "h3" : "h2";
  return (
    <ol className={small ? "z-guide z-guide-small" : "z-guide"}>
      {t.steps.map(({ title, text }, i) => (
        <li key={title}>
          <div className="z-draw" aria-hidden="true">
            {drawings[i]}
          </div>
          <Title>
            {i + 1}. {title}
          </Title>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Versión corta para el chat, con lo que hay que hacer si el aviso habla de un virus. */
export function ChatInstallGuide() {
  const lang = useLang();
  const { install: t } = useTexts();
  return (
    <div className="z-chat-guide">
      <InstallGuide small />
      <h3>{t.virus}</h3>
      <p>{t.virusText}</p>
      <Link className="z-link" href={localPath(lang, "/instalar")}>
        {t.full}
      </Link>
    </div>
  );
}
