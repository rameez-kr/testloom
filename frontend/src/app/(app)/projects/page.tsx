"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { routes } from "@/shared/lib/routes";
import type { ProjectSummaryDto } from "@/shared/types/api";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default function ProjectsPage() {
  const { api } = useAuth();
  const [projects, setProjects] = useState<ProjectSummaryDto[] | null>(null);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.get<ProjectSummaryDto[]>("/projects");
        if (!cancelled) setProjects(list);
      } catch {
        if (!cancelled) setProjects([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const list = projects ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Projects"
        description="Each project owns targets, imports, generated scripts, and run history."
        actions={<LinkButton href={routes.projectNew}>New project</LinkButton>}
      />
      <div className="grid gap-4">
        {projects === null ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : (
          list.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <Link
                    href={routes.project(p.id)}
                    className="text-base font-semibold text-zinc-900 hover:underline dark:text-zinc-50"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{p.description}</p>
                  <p className="mt-2 font-mono text-xs text-zinc-500">{p.targetUrl}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="neutral">{p.scriptCount} scripts</Badge>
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
                        Last run: {p.lastRunStatus}
                      </Badge>
                    ) : null}
                  </div>
                  <LinkButton variant="secondary" size="sm" href={routes.project(p.id)}>
                    Open
                  </LinkButton>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
