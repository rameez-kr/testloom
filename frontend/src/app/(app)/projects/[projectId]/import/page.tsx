import { ExcelImportPanel } from "@/features/import/components/excel-import-panel";
import { routes } from "@/shared/lib/routes";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default async function ImportPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Import test cases"
        description="Upload the Excel template or a file in the documented schema. Validation runs before generation."
        actions={
          <LinkButton variant="secondary" href={routes.project(projectId)}>
            Project overview
          </LinkButton>
        }
      />
      <ExcelImportPanel projectId={projectId} />
    </div>
  );
}
