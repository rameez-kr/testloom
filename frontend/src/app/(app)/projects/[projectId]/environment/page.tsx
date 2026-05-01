"use client";

import { use } from "react";

import { EnvironmentForm } from "@/features/projects/components/environment-form";
import { PageHeader } from "@/shared/ui/page-header";

export default function EnvironmentPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  return (
    <div className="space-y-8">
      <PageHeader
        title="Environment & secrets"
        description="Base URL and headers sync to the API. Secrets remain server-side only."
      />
      <EnvironmentForm projectId={projectId} />
    </div>
  );
}
