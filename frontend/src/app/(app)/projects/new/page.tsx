import { Label } from "@/shared/ui/label";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

import { CreateProjectForm } from "./ui/create-project-form";

export default function NewProjectPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="New project"
        description="Name your target application. You will configure URLs, secrets, and imports next."
        actions={
          <LinkButton variant="ghost" href="/projects">
            Cancel
          </LinkButton>
        }
      />
      <div className="max-w-xl space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <CreateProjectForm />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          <Label className="normal-case">Note</Label> — submission redirects to a demo project id for
          now. Replace with POST /projects when the API is live.
        </p>
      </div>
    </div>
  );
}
