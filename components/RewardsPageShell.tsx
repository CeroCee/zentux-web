import { RewardsPanel } from "@/components/RewardsPanel";
import { SiteShell } from "@/components/site/SiteShell";

export function RewardsPageShell({ completed = false }: { completed?: boolean }) {
  return (
    <SiteShell>
      <RewardsPanel completed={completed} standalone />
    </SiteShell>
  );
}
