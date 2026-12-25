"use client";

import Image from "next/image";
import { signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { useAccount } from "./AccountContext";

export function ProfileMenu({ onOpenProfile }: { onOpenProfile: () => void }) {
  const { data: session, status } = useSession();
  const { profile, loading } = useAccount();
  const [open, setOpen] = useState(false);
  const active = Boolean(profile?.license?.active);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#242428] px-3 text-sm font-semibold text-[#a9a7a6]"
      >
        {session?.user?.image ? (
          <Image src={session.user.image} alt="Avatar" width={26} height={26} className="rounded-full" />
        ) : (
          null
        )}
        <span className="max-w-28 truncate">{session?.user?.name || "Entrar"}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+14px)] z-[100] w-[330px] rounded-xl border border-white/15 bg-[#242428] p-5">
          {status !== "authenticated" ? (
            <div>
              <h3 className="text-xl font-semibold">Iniciar sesión con Discord</h3>
              <p className="mt-2 text-sm leading-6 text-[#a9a7a6]">
                Accede a tu cuenta y licencia vinculada.
              </p>
              <button
                onClick={() => void signIn("discord")}
                className="mt-5 w-full rounded-xl bg-[#5865f2] px-4 py-3 font-semibold text-white"
              >
                Entrar con Discord
              </button>
              <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-4 text-sm text-[#a9a7a6]">
                <p>✓ Sin contraseñas</p>
                <p>✓ Acceso rápido</p>
                <p>✓ Licencias vinculadas</p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                {session.user.image && (
                  <Image
                    src={session.user.image}
                    alt="Avatar de Discord"
                    width={54}
                    height={54}
                    className="rounded-full border border-white/15"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold">{session.user.name}</p>
                  <span className="mt-1 inline-flex rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {active ? "Con licencia" : "Sin licencia"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  onOpenProfile();
                  setOpen(false);
                }}
                className="mt-3 flex w-full items-center justify-between rounded-xl px-3 py-3 text-left hover:bg-white/[.06]"
              >
                <span>Mi perfil</span>
                <span>›</span>
              </button>
              <div className="rounded-xl px-3 py-3 text-sm text-[#a9a7a6]">
                {loading ? "Cargando licencia…" : active ? "Licencia activa vinculada" : "Sin licencia activa"}
              </div>
              <button
                onClick={() => void signOut()}
                className="mt-3 w-full border-t border-white/10 px-3 pt-4 text-left font-bold text-[#fb7185]"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
