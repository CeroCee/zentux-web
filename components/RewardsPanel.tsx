"use client";

import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type RewardsPanelProps = {
  completed?: boolean;
  standalone?: boolean;
  onBackHome?: () => void;
};

type RewardStep = "choose" | "starting" | "waiting" | "success" | "error";

type RewardStatus = {
  success?: boolean;
  sessionId?: string;
  lootLabsUrl?: string;
  status?: "pending" | "completed" | "claimed" | "expired" | "failed";
  rewardHours?: number;
  requiredTasks?: number;
  completedTasks?: number;
  expiresAt?: string;
  licenseExpiresAt?: string | null;
  completedAt?: string | null;
  claimedAt?: string | null;
  licenseKey?: string | null;
  error?: string;
};

const storageKey = "zentux_rewards_session_id";

export function RewardsPanel({
  completed = false,
  standalone = false,
}: RewardsPanelProps) {
  const { status } = useSession();
  const [step, setStep] = useState<RewardStep>(completed ? "waiting" : "choose");
  const [reward, setReward] = useState<RewardStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!completed) return;
    if (status === "loading") return;

    if (status !== "authenticated") {
      void signIn("discord", { callbackUrl: "/rewards/complete" });
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const sessionId =
      params.get("reward_session") ||
      params.get("puid") ||
      window.localStorage.getItem(storageKey) ||
      "";

    if (!sessionId) {
      setStep("error");
      setError("No encontramos una sesión de Rewards en este navegador. Vuelve a iniciar desde /rewards.");
      return;
    }

    let stopped = false;
    let attempts = 0;

    async function pollStatus() {
      attempts += 1;
      try {
        const response = await fetch("/api/account/rewards/status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data: RewardStatus = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "No pudimos verificar tu recompensa todavía.");
        }
        if (stopped) return;
        setReward(data);

        if (data.status === "claimed") {
          window.localStorage.removeItem(storageKey);
          setStep("success");
          return;
        }

        if (data.status === "expired" || data.status === "failed") {
          setStep("error");
          setError(
            data.status === "expired"
              ? "Esta sesión de Rewards expiró. Inicia una nueva desde /rewards."
              : "La verificación confirmo la sesión, pero Zentux no pudo activar el acceso. Contacta soporte."
          );
          return;
        }

        if (attempts < 60) {
          window.setTimeout(pollStatus, 3000);
        }
      } catch (pollError) {
        if (stopped) return;
        setError(pollError instanceof Error ? pollError.message : "No pudimos verificar tu recompensa todavía.");
        if (attempts < 60) {
          window.setTimeout(pollStatus, 3000);
        } else {
          setStep("error");
        }
      }
    }

    setStep("waiting");
    void pollStatus();

    return () => {
      stopped = true;
    };
  }, [completed, status]);

  const startReward = async () => {
    if (status === "loading" || step === "starting") return;
    if (status !== "authenticated") {
      await signIn("discord", { callbackUrl: "/rewards" });
      return;
    }

    setStep("starting");
    setError("");

    try {
      const response = await fetch("/api/account/rewards/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
      });
      const data: RewardStatus = await response.json().catch(() => ({}));
      if (!response.ok || !data.lootLabsUrl || !data.sessionId) {
        throw new Error(data.error || "No pudimos iniciar Rewards.");
      }

      window.localStorage.setItem(storageKey, data.sessionId);
      window.location.assign(data.lootLabsUrl);
    } catch (startError) {
      setStep("error");
      const message = startError instanceof Error ? startError.message : "No pudimos iniciar Rewards.";
      setError(message.includes("Rewards")
        ? message
        : "Ya tienes una licencia activa de Rewards. Espera a que expire antes de reclamar otra.");
    }
  };

  const renderRightCard = () => {
    if (step === "choose" || step === "starting") {
      return (
        <ProviderCard
          disabled={status === "loading" || step === "starting"}
          loading={step === "starting"}
          signedIn={status === "authenticated"}
          onContinue={startReward}
        />
      );
    }

    if (step === "success") return <SuccessCard reward={reward} />;
    if (step === "error") return <ErrorCard message={error} />;
    return <WaitingCard error={error} reward={reward} />;
  };

  return (
    <section className="z-rewards">
      <div>
        <h1 className="z-title">Gana 1 hora de acceso gratis</h1>
        <p className="z-lead">Completa unas misiones cortas y activa Zentux sin pagar. El progreso se comprueba solo.</p>
        <ol>
          <li>Entra con Discord y empieza las misiones.</li>
          <li>Complétalas en la página que se abre.</li>
          <li>Vuelve aquí y tu acceso se activa.</li>
        </ol>
        {!standalone && (
          <p className="z-note">No compartas tu clave y haz las misiones solo desde el enlace que abre esta página.</p>
        )}
      </div>
      <div>{renderRightCard()}</div>
    </section>
  );
}

function ProviderCard({
  disabled,
  loading,
  signedIn,
  onContinue,
}: {
  disabled: boolean;
  loading: boolean;
  signedIn: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="z-reward-card">
      <div className="z-reward-head">
        <Image src="/lootlabs-logo.svg" alt="" width={44} height={44} />
        <div>
          <h2>Misiones de LootLabs</h2>
          <p className="z-note">Son 3 pasos y suelen tardar entre 2 y 5 minutos.</p>
        </div>
      </div>
      <button type="button" className="z-button" onClick={onContinue} disabled={disabled}>
        {loading ? "Preparando misiones" : signedIn ? "Empezar misiones" : "Entrar con Discord"}
      </button>
    </div>
  );
}

function WaitingCard({ error, reward }: { error: string; reward: RewardStatus | null }) {
  const completedTasks = Math.min(reward?.completedTasks || 0, reward?.requiredTasks || 3);
  const requiredTasks = reward?.requiredTasks || 3;
  const lootLabsUrl = reward?.lootLabsUrl || "";

  return (
    <div className="rounded-xl border border-white/15 bg-[#242428] p-6 text-center">
      <h2 className="mt-5 text-3xl font-semibold text-white">
        Verificando progreso
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm font-semibold leading-7 text-[#a9a7a6]">
        Esperando la confirmación de progreso. Zentux necesita {requiredTasks} misiones verificadas para activar el acceso.
      </p>
      <div className="mt-5 rounded-2xl border border-white/15 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-[#a9a7a6]">
          <span>Progreso</span>
          <span>{completedTasks}/{requiredTasks}</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-white/15 transition-all"
            style={{ width: `${Math.max(5, (completedTasks / requiredTasks) * 100)}%` }}
          />
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left text-sm font-bold leading-7 text-[#a9a7a6]">
        <div>✓ No se activa acceso solo por abrir esta página.</div>
        <div>✓ El acceso se entrega al completar {requiredTasks} misiones verificadas.</div>
        <div>✓ Cada sesión usa un código único para evitar duplicados.</div>
      </div>
      {completedTasks < requiredTasks && lootLabsUrl && (
        <a
          href={lootLabsUrl}
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-[#f2f0eb] px-5 py-4 text-sm font-semibold text-[#1b1b1e] transition"
        >
          Continuar misiones
        </a>
      )}
      {completedTasks < requiredTasks && (
        <p className="mt-3 text-xs font-semibold leading-5 text-[#a9a7a6]">
          Completa una misión, vuelve aqui, y presiona el botón para continuar hasta llegar a {requiredTasks}/{requiredTasks}.
        </p>
      )}
      {error && (
        <p className="mt-4 text-sm font-bold text-[#fbbf24]">{error}</p>
      )}
    </div>
  );
}

function SuccessCard({ reward }: { reward: RewardStatus | null }) {
  const expiresAt = reward?.licenseExpiresAt || reward?.expiresAt
    ? new Intl.DateTimeFormat("es", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date((reward?.licenseExpiresAt || reward?.expiresAt) as string))
    : "1 hora desde la activación";

  return (
    <div className="rounded-xl border border-[#22c55e]/35 bg-[#03160f]/90 p-6 text-center">
      <h2 className="mt-5 text-3xl font-semibold text-white">Acceso activado</h2>
      <p className="mx-auto mt-3 max-w-md text-sm font-semibold leading-7 text-[#a9a7a6]">
        Recibiste 1 hora de acceso a Zentux desde Zentux Rewards.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <RewardMetric label="Tiempo restante" value="1h" />
        <RewardMetric label="Expira" value={expiresAt} />
      </div>
      <div className="mt-4 rounded-2xl border border-[#22c55e]/20 bg-[#22c55e]/10 p-4 text-left">
        <div className="text-[10px] font-semibold text-[#86efac]">Clave vinculada</div>
        <div className="mt-2 break-all font-mono text-sm font-semibold text-white">
          {reward?.licenseKey || "ZENTUX-REWARD-********"}
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a
          href="/?tab=products"
          className="rounded-2xl bg-[#f2f0eb] px-5 py-4 text-sm font-semibold text-black"
        >
          Abrir Zentux
        </a>
        <a
          href="/"
          className="rounded-2xl border border-white/15 px-5 py-4 text-sm font-semibold text-white"
        >
          Volver al inicio
        </a>
      </div>
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[#ef4444]/35 bg-[#19060a]/90 p-6 text-center">
      <h2 className="mt-5 text-3xl font-semibold text-white">No se pudo activar</h2>
      <p className="mx-auto mt-3 max-w-md text-sm font-semibold leading-7 text-[#f3c4c4]">
        {message || "No pudimos verificar esta recompensa. Intenta crear una nueva sesión."}
      </p>
      <a
        href="/rewards"
        className="mt-6 inline-flex rounded-2xl bg-[#f2f0eb] px-5 py-4 text-sm font-semibold text-[#1b1b1e]"
      >
        Volver a Rewards
      </a>
    </div>
  );
}

function RewardMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="text-[10px] font-semibold text-[#a9a7a6]">
        {label}
      </div>
      <div className="mt-2 text-lg font-semibold text-white">{value}</div>
    </div>
  );
}
