import Link from "next/link";

import { routes } from "@/shared/lib/routes";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Organization settings"
        description="Billing, identity provider, and policies will map to your identity microservice."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold">Workspace</h2>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <p>Org name and slug come from your session; extended workspace fields are planned.</p>
            <LinkButton href={routes.dashboard} variant="secondary" size="sm">
              Back to dashboard
            </LinkButton>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold">Runners</h2>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <p>Register self-hosted agents and view heartbeat status.</p>
            <LinkButton href={routes.settingsRunners} size="sm">
              Manage runners
            </LinkButton>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-zinc-500">
        Security note: API keys and LLM quotas stay server-side; this UI only shows handles.{" "}
        <Link href={routes.projects} className="text-teal-700 underline dark:text-teal-400">
          Projects →
        </Link>
      </p>
    </div>
  );
}
