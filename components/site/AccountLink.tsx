"use client";

import Image from "next/image";
import Link from "next/link";
import { localPath } from "@/lib/idiomas";
import { useLang, useTexts } from "./idioma";
import { useAccount, useSubscription } from "./useAccount";

/** Entrada a la cuenta en la cabecera. */
export function AccountLink() {
  const { account } = useAccount();
  const sub = useSubscription(account);
  const lang = useLang();
  const t = useTexts();

  return (
    <Link href={localPath(lang, "/entrar")} className="z-account">
      {account?.avatar && <Image src={account.avatar} alt="" width={26} height={26} />}
      <span>{account ? account.name : t.signIn}</span>
      {sub?.active && <span className="z-plus-chip">Plus</span>}
    </Link>
  );
}
