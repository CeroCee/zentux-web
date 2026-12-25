"use client";

import Image from "next/image";
import Link from "next/link";
import { useAccount } from "./useAccount";

/** Entrada a la cuenta en la cabecera. */
export function AccountLink() {
  const { account } = useAccount();

  return (
    <Link href="/entrar" className="z-account">
      {account?.avatar && <Image src={account.avatar} alt="" width={26} height={26} />}
      <span>{account ? account.name : "Entrar"}</span>
    </Link>
  );
}
