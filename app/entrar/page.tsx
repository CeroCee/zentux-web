import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { SignIn } from "@/components/site/SignIn";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entra con Discord para usar Zentux v7 y Optimizer Pro gratis.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <SiteShell>
      <SignIn />
    </SiteShell>
  );
}
