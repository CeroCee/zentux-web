"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/idiomas";
import { useLang } from "./idioma";

type Plan = "basico" | "plus" | "pro";
type Estado = { nombre: string; plan: Plan | null; fallo: boolean; hasta: number; termina: boolean; cliente: boolean };

const planes: { id: Plan; precio: number; frases: number }[] = [
  { id: "basico", precio: 2.99, frases: 20 },
  { id: "plus", precio: 4.99, frases: 50 },
  { id: "pro", precio: 9.99, frases: 120 },
];
const nombres: Record<Lang, Record<Plan, string>> = {
  es: { basico: "Básico", plus: "Plus", pro: "Pro" },
  en: { basico: "Basic", plus: "Plus", pro: "Pro" },
  pt: { basico: "Básico", plus: "Plus", pro: "Pro" },
};

const textos = {
  es: {
    title: "Habla con Zentux de verdad",
    text: "Pregúntale lo que sea y deja que haga cosas por ti. Solo cambia cuántas frases tienes al día.",
    month: "al mes",
    phrases: (n: number) => `${n} frases al día`,
    choose: "Elegir",
    change: "Cambiar a este",
    current: "Tu plan",
    manage: "Cambiar o cancelar",
    hello: (name: string) => `Hola, ${name}`,
    renews: (date: string) => `Se renueva el ${date}.`,
    ends: (date: string) => `Cancelado. Lo tienes hasta el ${date}.`,
    done: "Listo, ya está. Vuelve a Zentux y háblale.",
    waiting: "Confirmando el pago con Stripe.",
    late: "Stripe todavía no lo confirma. Si pagaste, se activa solo en unos minutos.",
    cancelled: "No se cobró nada.",
    failed: "El último cobro no pasó. Cambia tu tarjeta para seguir.",
    card: "Cambiar tarjeta",
    open: "Abre esta página desde Zentux, en Ajustes, Voz, Ver planes. Así sabemos cuál es tu cuenta.",
    closed: "Los planes todavía no están abiertos.",
    error: "No se pudo abrir Stripe. Prueba otra vez en un momento.",
    note: "Pagas con Stripe; Zentux no ve tu tarjeta. Se renueva cada mes y cancelas cuando quieras. Si eres menor de edad, debe pagar un adulto.",
    free: "Las órdenes básicas, el oído bueno y la voz de Zentux siguen gratis.",
  },
  en: {
    title: "Really talk to Zentux",
    text: "Ask it anything and let it do things for you. The only difference is how many phrases you get each day.",
    month: "a month",
    phrases: (n: number) => `${n} phrases a day`,
    choose: "Choose",
    change: "Switch to this",
    current: "Your plan",
    manage: "Change or cancel",
    hello: (name: string) => `Hi, ${name}`,
    renews: (date: string) => `Renews on ${date}.`,
    ends: (date: string) => `Cancelled. It's yours until ${date}.`,
    done: "All set. Go back to Zentux and talk to it.",
    waiting: "Confirming the payment with Stripe.",
    late: "Stripe hasn't confirmed it yet. If you paid, it turns on by itself in a few minutes.",
    cancelled: "You weren't charged.",
    failed: "The last payment didn't go through. Update your card to keep going.",
    card: "Update card",
    open: "Open this page from Zentux, in Settings, Voice, See plans. That's how we know which account is yours.",
    closed: "Plans aren't open yet.",
    error: "Couldn't open Stripe. Try again in a moment.",
    note: "You pay with Stripe; Zentux never sees your card. Renews monthly, cancel anytime. If you're under 18, an adult must pay.",
    free: "Basic commands, better hearing and Zentux's voice stay free.",
  },
  pt: {
    title: "Converse de verdade com o Zentux",
    text: "Pergunte o que quiser e deixe ele fazer coisas por você. Só muda quantas frases você tem por dia.",
    month: "por mês",
    phrases: (n: number) => `${n} frases por dia`,
    choose: "Escolher",
    change: "Mudar para este",
    current: "Seu plano",
    manage: "Mudar ou cancelar",
    hello: (name: string) => `Olá, ${name}`,
    renews: (date: string) => `Renova em ${date}.`,
    ends: (date: string) => `Cancelado. É seu até ${date}.`,
    done: "Pronto. Volte ao Zentux e fale com ele.",
    waiting: "Confirmando o pagamento com o Stripe.",
    late: "O Stripe ainda não confirmou. Se você pagou, ativa sozinho em alguns minutos.",
    cancelled: "Nada foi cobrado.",
    failed: "O último pagamento não passou. Troque o cartão para continuar.",
    card: "Trocar cartão",
    open: "Abra esta página pelo Zentux, em Ajustes, Voz, Ver planos. Assim sabemos qual é a sua conta.",
    closed: "Os planos ainda não estão abertos.",
    error: "Não deu para abrir o Stripe. Tente de novo daqui a pouco.",
    note: "Você paga com o Stripe; o Zentux não vê seu cartão. Renova todo mês e você cancela quando quiser. Se você é menor de idade, um adulto deve pagar.",
    free: "As ordens básicas, o ouvido bom e a voz do Zentux continuam grátis.",
  },
};

/** El pase llega detrás de la almohadilla, que no viaja a ningún servidor, y se quita de la dirección. Dura mientras la pestaña esté abierta. */
function leerPase() {
  const found = window.location.hash.match(/^#pase=([A-Za-z0-9_-]{24})$/)?.[1];
  try {
    if (found) sessionStorage.setItem("zx_pase", found);
    if (found) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    return found ?? sessionStorage.getItem("zx_pase");
  } catch {
    return found ?? null;
  }
}

export function Planes() {
  const lang = useLang();
  const t = textos[lang];
  const [estado, setEstado] = useState<Estado | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState<string | null>("cargando");
  const [pase, setPase] = useState<string | null>(null);

  const pedir = (path: string, extra: object = {}, conPase = pase) =>
    fetch(`/api/pagos/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pase: conPase, idioma: lang, ...extra }) });

  useEffect(() => {
    let vivo = true;
    const vuelta = new URLSearchParams(window.location.search).get("estado");
    (async () => {
      const mio = leerPase();
      setPase(mio);
      if (vuelta === "cancelado") setAviso(t.cancelled);
      if (vuelta === "listo") setAviso(t.waiting);
      for (let vez = 0; vez < (vuelta === "listo" ? 8 : 1) && vivo; vez++) {
        if (vez) await new Promise((next) => setTimeout(next, 1500));
        const response = await pedir("estado", {}, mio);
        const answer = (await response.json()) as Estado & { error?: string };
        if (!vivo) return;
        if (!response.ok) {
          setAviso(answer.error === "sesion" ? t.open : answer.error === "cerrado" ? t.closed : t.error);
          return;
        }
        setEstado(answer);
        if (vuelta !== "listo") return;
        if (answer.plan) return setAviso(t.done);
      }
      if (vivo) setAviso(t.late);
    })()
      .catch(() => vivo && setAviso(t.error))
      .finally(() => vivo && setOcupado(null));
    return () => {
      vivo = false;
    };
    // Solo al abrir la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ir(path: "comprar" | "gestionar", plan?: Plan) {
    if (ocupado) return;
    setOcupado(plan ?? path);
    try {
      const response = await pedir(path, { plan });
      const answer = (await response.json()) as { url?: string; error?: string };
      const host = answer.url ? new URL(answer.url).hostname : "";
      if (response.ok && (host === "checkout.stripe.com" || host === "billing.stripe.com")) {
        window.location.assign(answer.url!);
        return;
      }
      setAviso(answer.error === "sesion" ? t.open : t.error);
    } catch {
      setAviso(t.error);
    }
    setOcupado(null);
  }

  const fecha = estado?.hasta
    ? new Date(estado.hasta * 1000).toLocaleDateString(lang === "pt" ? "pt-BR" : lang, { day: "numeric", month: "long" })
    : "";

  return (
    <section className="z-plans">
      <h1 className="z-title">{t.title}</h1>
      <p className="z-lead">{t.text}</p>
      <div className="z-plans-status" role="status">
        {estado && <strong>{t.hello(estado.nombre)}</strong>}
        {aviso && <p>{aviso}</p>}
        {estado?.plan && !aviso && <p>{estado.termina ? t.ends(fecha) : t.renews(fecha)}</p>}
        {estado?.fallo && (
          <p>
            {t.failed}{" "}
            <button type="button" className="z-link" onClick={() => void ir("gestionar")}>
              {t.card}
            </button>
          </p>
        )}
      </div>
      <ul className="z-plans-list">
        {planes.map(({ id, precio, frases }) => {
          const esMio = estado?.plan === id;
          return (
            <li key={id} className={esMio ? "is-mine" : undefined}>
              <h2>{nombres[lang][id]}</h2>
              <p className="z-plans-price">
                <strong>${precio}</strong> {t.month}
              </p>
              <p>{t.phrases(frases)}</p>
              <button
                type="button"
                className={esMio ? "z-button z-button-quiet" : "z-button"}
                disabled={!estado || ocupado !== null}
                aria-busy={ocupado === id}
                onClick={() => void (estado?.plan ? ir("gestionar") : ir("comprar", id))}
              >
                {esMio ? t.manage : estado?.plan ? t.change : t.choose}
              </button>
              {esMio && <span className="z-note">{t.current}</span>}
            </li>
          );
        })}
      </ul>
      <p className="z-lead">{t.free}</p>
      <p className="z-note">{t.note}</p>
    </section>
  );
}
