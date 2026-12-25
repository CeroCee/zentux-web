import { SignIn } from "@/components/site/SignIn";
import { SiteShell } from "@/components/site/SiteShell";
import { signInMetadata } from "@/lib/paginas";

export const metadata = signInMetadata("es");

export default function SignInPage() {
  return (
    <SiteShell>
      <SignIn />
    </SiteShell>
  );
}
