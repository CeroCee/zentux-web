import { Planes } from "@/components/site/Planes";
import { SiteShell } from "@/components/site/SiteShell";
import { plansMetadata } from "@/lib/paginas";

export const metadata = plansMetadata("en");

export default function PlansPage() {
  return (
    <SiteShell>
      <Planes />
    </SiteShell>
  );
}
