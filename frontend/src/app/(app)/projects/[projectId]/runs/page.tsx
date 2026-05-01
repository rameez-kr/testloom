"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";

import { RunStatusBadge } from "@/features/runs/run-status-badge";
import { useAuth } from "@/features/auth/auth-context";
import { routes } from "@/shared/lib/routes";
import { runnerTypeLabel } from "@/shared/lib/runner-label";
import type { RunDto } from "@/shared/types/api";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

function formatDuration(ms: number | null) {
  if (ms == null) return "—";
  const s = Math.round(ms / 1000);
  return `${s}s`;
}

export default function RunsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const { api } = useAuth();
  const [runs, setRuns] = useState<RunDto[] | null>(null);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.get<RunDto[]>(`/projects/${projectId}/runs`);
        if (!cancelled) setRuns(list);
      } catch {
        if (!cancelled) setRuns([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  const list = runs ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Runs"
        description="Execution history from hosted jobs or self-hosted agents."
        actions={<LinkButton href={routes.projectRunNew(projectId)}>New run</LinkButton>}
      />

      {runs === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : list.length === 0 ? (
        <EmptyState
          title="No runs yet"
          description="Confirm scripts, pick a runner, and start your first job."
          action={<LinkButton href={routes.projectRunNew(projectId)}>Configure run</LinkButton>}
        />
      ) : (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold">History</h2>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800">
                  <th className="pb-2 pr-4 font-medium">Run</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Runner</th>
                  <th className="pb-2 pr-4 font-medium">Results</th>
                  <th className="pb-2 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-100 dark:border-zinc-800/80">
                    <td className="py-3 pr-4 font-mono text-xs">
                      <Link
                        href={routes.projectRun(projectId, r.id)}
                        className="text-teal-700 underline dark:text-teal-400"
                      >
                        {r.id}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <RunStatusBadge status={r.status} />
                    </td>
                    <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                      {runnerTypeLabel(r.runner_type)}
                    </td>
                    <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                      {r.passed} passed · {r.failed} failed
                    </td>
                    <td className="py-3 text-zinc-600 dark:text-zinc-400">
                      {formatDuration(r.duration_ms)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
