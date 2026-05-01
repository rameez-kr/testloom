"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";

import { RunStatusBadge } from "@/features/runs/run-status-badge";
import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import { runnerTypeLabel } from "@/shared/lib/runner-label";
import type { RunDto } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

function formatWhen(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function isActiveStatus(s: string) {
  return s === "queued" || s === "running";
}

export default function RunDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; runId: string }>;
}) {
  const { projectId, runId } = use(params);
  const { api } = useAuth();
  const [run, setRun] = useState<RunDto | undefined>(undefined);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!api) return;
    const client = api;
    let cancelled = false;

    async function tick() {
      try {
        const r = await client.get<RunDto>(`/projects/${projectId}/runs/${runId}`);
        if (cancelled) return;
        setRun(r);
        setNotFound(false);
        setLoadError(null);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof HttpError && e.status === 404) {
          setNotFound(true);
          setRun(undefined);
          setLoadError(null);
        } else {
          setLoadError(e instanceof HttpError ? e.message : "Failed to load run");
        }
      }
    }

    void tick();
    const id = window.setInterval(() => void tick(), 1500);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [api, projectId, runId]);

  if (loadError && run === undefined && !notFound) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-700 dark:text-red-400">{loadError}</p>
        <LinkButton href={routes.projectRuns(projectId)}>All runs</LinkButton>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">This run was not found.</p>
        <LinkButton href={routes.projectRuns(projectId)}>All runs</LinkButton>
      </div>
    );
  }

  if (run === undefined) {
    return <p className="text-sm text-zinc-500">Loading…</p>;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Run ${run.id}`}
        description={`Created ${formatWhen(run.created_at)} · Started ${formatWhen(run.started_at)}`}
        actions={
          <LinkButton variant="secondary" href={routes.projectRuns(projectId)}>
            All runs
          </LinkButton>
        }
      />

      {isActiveStatus(run.status) ? (
        <p className="text-xs text-zinc-500">Updating while status is {run.status}…</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <RunStatusBadge status={run.status} />
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          Runner: {runnerTypeLabel(run.runner_type)}
        </span>
        {run.label ? (
          <span className="text-sm text-zinc-600 dark:text-zinc-400">Label: {run.label}</span>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Passed</p>
            <p className="text-2xl font-semibold text-emerald-700 dark:text-emerald-400">{run.passed}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Failed</p>
            <p className="text-2xl font-semibold text-red-700 dark:text-red-400">{run.failed}</p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <p className="text-xs uppercase text-zinc-500">Finished</p>
            <p className="text-sm text-zinc-900 dark:text-zinc-50">{formatWhen(run.finished_at)}</p>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Artifacts</h2>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-sm text-zinc-500">
          <Button type="button" variant="secondary" disabled title="Planned: link to blob storage">
            Open Playwright HTML report
          </Button>
          <Button type="button" variant="secondary" disabled title="Planned: signed download URL">
            Download trace.zip
          </Button>
        </CardContent>
      </Card>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        <Link href={routes.projectScriptEditor(projectId)} className="text-teal-700 underline dark:text-teal-400">
          Edit scripts
        </Link>{" "}
        if failures need fixes.
      </p>
    </div>
  );
}
