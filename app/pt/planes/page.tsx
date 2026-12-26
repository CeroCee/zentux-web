import { Planes } from "@/components/site/Planes";
import { SiteShell } from "@/components/site/SiteShell";
import { plansMetadata } from "@/lib/paginas";

export const metadata = plansMetadata("pt");

export default function PlansPage() {
  return (
    <SiteShell>
      <Planes />
    </SiteShell>
  );
}
