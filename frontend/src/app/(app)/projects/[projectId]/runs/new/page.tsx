import { RunConfigForm } from "@/features/runs/components/run-config-form";
import { routes } from "@/shared/lib/routes";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default async function NewRunPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Start run"
        description="Choose runner, confirm branch/revision of scripts, and enqueue execution."
        actions={
          <LinkButton variant="secondary" href={routes.projectRuns(projectId)}>
            Cancel
          </LinkButton>
        }
      />
      <RunConfigForm projectId={projectId} />
    </div>
  );
}
