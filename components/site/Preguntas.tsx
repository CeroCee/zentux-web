"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { idiomaDe, maxPregunta, needsInstallGuide, type Mensaje } from "@/lib/chat";
import { LangProvider, useLang, useTexts } from "./idioma";
import { ChatInstallGuide } from "./InstallGuide";
import { Pespunte } from "./Pespunte";

const discordUrl = "https://discord.gg/KEWZHDQq6X";
type Problem = "limite" | "diario" | "agotado" | "error";

/** Lee la respuesta según llega y avisa con el texto que lleva. */
async function readAnswer(body: ReadableStream<Uint8Array>, onText: (text: string) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    pending += decoder.decode(value, { stream: !done });
    const lines = pending.split("\n");
    pending = done ? "" : lines.pop() ?? "";
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      try {
        const part = JSON.parse(data);
        text += part.choices?.[0]?.delta?.content ?? part.response ?? "";
      } catch {
        // Un aviso suelto que no es texto de la respuesta.
      }
    }
    onText(text.replace(/\*\*/g, "").trimStart());
    if (done) return text.trim();
  }
}

export function Preguntas() {
  const lang = useLang();
  const t = useTexts();
  const [messages, setMessages] = useState<Mensaje[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const alive = useRef<AbortController | null>(null);

  const follow = useRef(false);

  useEffect(() => () => alive.current?.abort(), []);

  // Si alguien se desplaza por su cuenta, la página deja de seguir la respuesta.
  useEffect(() => {
    const stop = () => (follow.current = false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, []);

  // Baja lo justo para que se vea la respuesta, sin que la pregunta se vaya por arriba.
  useLayoutEffect(() => {
    const form = formRef.current;
    const page = form?.parentElement;
    if (!follow.current || !form || !page) return;
    const alert = page.querySelector(".z-ask-problem");
    const last = alert ?? page.querySelector(".z-chat")?.lastElementChild;
    if (!last) return;
    const hidden = last.getBoundingClientRect().bottom + 24 - form.getBoundingClientRect().top;
    const question = [...page.querySelectorAll(".z-chat-person")].at(-1);
    const room = alert || !question ? hidden : question.getBoundingClientRect().top - 92;
    const move = Math.min(hidden, room);
    if (move > 0) window.scrollBy({ top: move, behavior: "instant" });
  }, [messages, problem, busy]);

  const ask = async (question: string) => {
    const history: Mensaje[] = [...messages, { de: "persona", texto: question }];
    const controller = new AbortController();
    alive.current = controller;
    follow.current = true;
    setMessages([...history, { de: "ia", texto: "" }]);
    setDraft("");
    setProblem(null);
    setBusy(true);
    try {
      const response = await fetch("/api/preguntar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idioma: lang, mensajes: history.slice(-5) }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const { error } = await response.json().catch(() => ({ error: "error" }));
        throw new Error(error);
      }
      const answer = await readAnswer(response.body, (texto) => setMessages([...history, { de: "ia", texto }]));
      if (!answer) throw new Error("error");
    } catch (error) {
      if (controller.signal.aborted) return;
      const kind = error instanceof Error ? error.message : "";
      setProblem(kind === "limite" || kind === "diario" || kind === "agotado" ? kind : "error");
      // La pregunta vuelve a la caja para no tener que escribirla otra vez.
      setMessages(messages);
      setDraft(question);
    }
    setBusy(false);
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const question = draft.trim();
    if (question && !busy) void ask(question);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  // Los dibujos salen una sola vez por conversación.
  const guideAt = messages.findIndex(({ de, texto }) => de === "persona" && needsInstallGuide(texto));

  const inicio = messages.length === 0;
  const pespunte = (
    <Pespunte
      recibe={inicio}
      animo={busy ? (messages.at(-1)?.texto ? "responde" : "piensa") : problem ? "falla" : "quieto"}
      escrito={busy ? "" : draft}
      caja={formRef}
    />
  );

  return (
    <div className={`z-wrap z-page z-narrow ${inicio ? "z-ask-home" : "z-ask-chat"}`}>
      {inicio && pespunte}
      <h1 className="z-title">{t.ask.title}</h1>
      {inicio && <p className="z-lead">{t.ask.soy}</p>}
      {messages.length > 0 && (
        <div className="z-chat" role="log" aria-busy={busy}>
          {messages.map(({ de, texto }, i) => (
            <Fragment key={i}>
              {de === "persona" ? (
                <p className="z-chat-person">{texto}</p>
              ) : (
                <div className="z-chat-row">
                  {i === messages.length - 1 && pespunte}
                  <p className="z-chat-ai">
                    {texto || <span className="z-chat-wait" role="status" aria-label={t.ask.thinking} />}
                  </p>
                </div>
              )}
              {de === "ia" && texto && !(busy && i === messages.length - 1) && i === guideAt + 1 && (
                <LangProvider lang={idiomaDe(messages[guideAt].texto, lang)}>
                  <ChatInstallGuide />
                </LangProvider>
              )}
            </Fragment>
          ))}
        </div>
      )}
      {problem && (
        <p className="z-ask-problem" role="alert">
          {t.ask[problem]}
        </p>
      )}
      <form className="z-ask" ref={formRef} onSubmit={submit}>
        <textarea
          rows={1}
          value={draft}
          maxLength={maxPregunta}
          placeholder={t.ask.placeholder}
          aria-label={t.ask.title}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" aria-label={t.ask.send} disabled={busy || !draft.trim()}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 14V2M3 7l5-5 5 5" />
          </svg>
        </button>
      </form>
      <p className="z-ask-note">
        {t.ask.note}{" "}
        <a href={discordUrl} target="_blank" rel="noreferrer">
          Discord
        </a>
      </p>
      {problem === "agotado" && (
        <div className="z-faq">
          {t.faq.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
