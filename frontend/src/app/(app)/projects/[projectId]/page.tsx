"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { RunStatusBadge } from "@/features/runs/run-status-badge";
import { useAuth } from "@/features/auth/auth-context";
import { routes } from "@/shared/lib/routes";
import type { ProjectDetailDto, RunDto, ScriptFileDto } from "@/shared/types/api";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";

export default function ProjectOverviewPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { api } = useAuth();
  const [project, setProject] = useState<ProjectDetailDto | null>(null);
  const [runs, setRuns] = useState<RunDto[]>([]);
  const [scripts, setScripts] = useState<ScriptFileDto[]>([]);

  useEffect(() => {
    if (!api || !projectId) return;
    let cancelled = false;
    (async () => {
      try {
        const [p, r, s] = await Promise.all([
          api.get<ProjectDetailDto>(`/projects/${projectId}`),
          api.get<RunDto[]>(`/projects/${projectId}/runs`),
          api.get<ScriptFileDto[]>(`/projects/${projectId}/scripts`),
        ]);
        if (!cancelled) {
          setProject(p);
          setRuns(r);
          setScripts(s);
        }
      } catch {
        if (!cancelled) setProject(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  if (project === null && api) {
    return <p className="text-sm text-zinc-500">Could not load project.</p>;
  }

  if (!project) {
    return <p className="text-sm text-zinc-500">Loading…</p>;
  }

  const lastRun = runs[0];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Target URL</p>
            <p className="break-all font-mono text-sm text-zinc-900 dark:text-zinc-50">{project.target_url}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Scripts</p>
            <p className="text-2xl font-semibold">{scripts.length}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Last run</p>
            {lastRun ? (
              <div className="mt-2 flex items-center gap-2">
                <RunStatusBadge status={lastRun.status} />
                <Link
                  href={routes.projectRun(projectId, lastRun.id)}
                  className="text-sm text-teal-700 underline dark:text-teal-400"
                >
                  View
                </Link>
              </div>
            ) : (
              <p className="text-sm text-zinc-500">None yet</p>
            )}
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <LinkButton href={routes.projectImport(projectId)}>Import Excel</LinkButton>
        <LinkButton href={routes.projectEnvironment(projectId)} variant="secondary">
          Environment
        </LinkButton>
        <LinkButton href={routes.projectGenerate(projectId)} variant="secondary">
          Generate
        </LinkButton>
        <LinkButton href={routes.projectScripts(projectId)} variant="secondary">
          Scripts
        </LinkButton>
        <LinkButton href={routes.projectRunNew(projectId)} variant="secondary">
          New run
        </LinkButton>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Script files</h2>
        </CardHeader>
        <CardContent className="space-y-2">
          {scripts.length === 0 ? (
            <p className="text-sm text-zinc-500">No scripts yet. Import and generate, or add files in the API.</p>
          ) : (
            scripts.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800"
              >
                <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{s.path}</span>
                <span className="text-xs uppercase text-zinc-500">{s.source}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
