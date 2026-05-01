"use client";

import { use, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { GENERATED_SCRIPTS_PREFIX } from "@/shared/constants/script-paths";
import { routes } from "@/shared/lib/routes";
import type { ScriptFileDto } from "@/shared/types/api";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

import { ScriptWorkspace } from "./ui/script-workspace";

export default function ScriptEditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const { api } = useAuth();
  const [files, setFiles] = useState<ScriptFileDto[] | null>(null);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.get<ScriptFileDto[]>(`/projects/${projectId}/scripts`);
        if (!cancelled) setFiles(list);
      } catch {
        if (!cancelled) setFiles([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  const list = files ?? [];
  const fromImport = list.find((f) => f.path.startsWith(GENERATED_SCRIPTS_PREFIX));
  const initial = fromImport ?? list[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Script editor"
        description="Changes call PUT /projects/…/scripts/resolve on Save draft."
        actions={
          <LinkButton variant="secondary" href={routes.projectScripts(projectId)}>
            Back to list
          </LinkButton>
        }
      />
      {files === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : (
        <ScriptWorkspace
          projectId={projectId}
          files={list.map((f) => ({ path: f.path, content: f.content, source: f.source as "template" | "llm" | "manual" }))}
          initialPath={initial?.path ?? "tests/example.spec.ts"}
          initialContent={
            initial?.content ??
            `import { test, expect } from "@playwright/test";\n\ntest("example", async ({ page }) => {\n  await page.goto("/");\n});\n`
          }
        />
      )}
    </div>
  );
}
