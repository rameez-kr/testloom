"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { routes } from "@/shared/lib/routes";
import type { ProjectSummaryDto } from "@/shared/types/api";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default function DashboardPage() {
  const { api } = useAuth();
  const [projects, setProjects] = useState<ProjectSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.get<ProjectSummaryDto[]>("/projects");
        if (!cancelled) setProjects(list);
      } catch {
        if (!cancelled) {
          setError("Could not load projects. Is the API running?");
          setProjects([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const list = projects ?? [];
  const runnable = list.filter((p) => p.scriptCount > 0).length;
  const withFailures = list.filter((p) => p.lastRunStatus === "failed").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Live data from your TestLoom API."
        actions={<LinkButton href={routes.projectNew}>New project</LinkButton>}
      />

      {error ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Active projects
            </p>
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {projects === null ? "…" : list.length}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Ready to run
            </p>
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {projects === null ? "…" : runnable}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Needs attention
            </p>
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {projects === null ? "…" : withFailures}
            </p>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Recent projects
          </h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {projects === null ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : list.length === 0 ? (
            <p className="text-sm text-zinc-500">No projects yet. Create one to get started.</p>
          ) : (
            list.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-100 p-3 dark:border-zinc-800"
              >
                <div>
                  <Link
                    href={routes.project(p.id)}
                    className="font-medium text-zinc-900 hover:underline dark:text-zinc-50"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {p.targetUrl} · {p.scriptCount} scripts
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {p.lastRunStatus ? (
                    <Badge
                      tone={
                        p.lastRunStatus === "passed"
                          ? "success"
                          : p.lastRunStatus === "failed"
                            ? "danger"
                            : "neutral"
                      }
                    >
                      Last: {p.lastRunStatus}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">No runs</Badge>
                  )}
                  <LinkButton variant="secondary" size="sm" href={routes.project(p.id)}>
                    Open
                  </LinkButton>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
