"use client";

import { use, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { routes } from "@/shared/lib/routes";
import type { ScriptFileDto } from "@/shared/types/api";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default function ScriptsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const { api } = useAuth();
  const [scripts, setScripts] = useState<ScriptFileDto[] | null>(null);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.get<ScriptFileDto[]>(`/projects/${projectId}/scripts`);
        if (!cancelled) setScripts(list);
      } catch {
        if (!cancelled) setScripts([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  const list = scripts ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Scripts"
        description="Files from the API. Edits sync from the editor screen."
        actions={<LinkButton href={routes.projectScriptEditor(projectId)}>Open editor</LinkButton>}
      />

      {scripts === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : list.length === 0 ? (
        <EmptyState
          title="No scripts yet"
          description="Run codegen or seed data, then refresh."
          action={<LinkButton href={routes.projectImport(projectId)}>Go to import</LinkButton>}
        />
      ) : (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold">Files</h2>
          </CardHeader>
          <CardContent className="space-y-2">
            {list.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800"
              >
                <span className="font-mono text-sm text-zinc-900 dark:text-zinc-100">{s.path}</span>
                <div className="flex items-center gap-2">
                  <Badge tone={s.source === "llm" ? "info" : "neutral"}>{s.source}</Badge>
                  <LinkButton size="sm" variant="secondary" href={routes.projectScriptEditor(projectId)}>
                    Edit
                  </LinkButton>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
