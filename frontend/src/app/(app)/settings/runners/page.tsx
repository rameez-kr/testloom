import { RunnerInstallPanel } from "@/features/settings/components/runner-install-panel";
import { PageHeader } from "@/shared/ui/page-header";

export default function RunnersSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Self-hosted runners"
        description="Agents poll the control plane with a tenant-scoped token. No inbound firewall holes required."
      />
      <RunnerInstallPanel />
    </div>
  );
}
