"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { parseCodegenSteps } from "@/features/codegen/lib/parse-codegen-steps";
import { GENERATED_SCRIPTS_PREFIX } from "@/shared/constants/script-paths";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import type { CodegenJobDto } from "@/shared/types/api";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { LinkButton } from "@/shared/ui/link-button";
import { PageHeader } from "@/shared/ui/page-header";

export default function GeneratePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const { api } = useAuth();
  const [job, setJob] = useState<CodegenJobDto | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const refresh = useCallback(async () => {
    if (!api) return;
    try {
      const latest = await api.get<CodegenJobDto | null>(
        `/projects/${projectId}/codegen/jobs/latest`,
      );
      setJob(latest ?? null);
    } catch {
      setJob(null);
    }
  }, [api, projectId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function startJob() {
    if (!api) return;
    setStarting(true);
    setError(null);
    try {
      const res = await api.post<{ job: CodegenJobDto; message?: string }>(
        `/projects/${projectId}/codegen/jobs`,
      );
      if (res.job?.status === "failed" && res.job.error_message) {
        setError(res.job.error_message);
      }
      await refresh();
    } catch (e) {
      setError(e instanceof HttpError ? e.message : "Failed to start codegen");
    } finally {
      setStarting(false);
    }
  }

  const steps = parseCodegenSteps(job);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Codegen pipeline"
        description={`Generates Playwright specs under ${GENERATED_SCRIPTS_PREFIX} from your latest successful Excel import. Upload and stage a spreadsheet on Import first.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => void refresh()}>
              Refresh
            </Button>
            <Button type="button" disabled={starting} onClick={() => void startJob()}>
              {starting ? "Starting…" : "Start codegen job"}
            </Button>
            <LinkButton href={routes.projectScripts(projectId)}>Open scripts</LinkButton>
          </div>
        }
      />

      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Latest job</h2>
          {job ? (
            <p className="text-xs text-zinc-500">
              {job.id} · {job.status}
            </p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          {job === undefined ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : job === null ? (
            <p className="text-sm text-zinc-500">No codegen job yet. Start one above.</p>
          ) : job.status === "failed" && job.error_message ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
              {job.error_message}
            </p>
          ) : steps.length === 0 ? (
            <p className="text-sm text-zinc-500">No steps payload.</p>
          ) : (
            steps.map((s, i) => (
              <div
                key={`${s.name}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-zinc-400">{i + 1}</span>
                  <span className="text-sm text-zinc-900 dark:text-zinc-100">{s.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={s.source === "llm" ? "info" : "neutral"}>{s.source}</Badge>
                  <Badge tone={s.done ? "success" : "warning"}>{s.done ? "Done" : "Pending"}</Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Edit files in{" "}
        <Link href={routes.projectScriptEditor(projectId)} className="text-teal-700 underline dark:text-teal-400">
          Scripts → Editor
        </Link>
        , then{" "}
        <Link href={routes.projectRunNew(projectId)} className="text-teal-700 underline dark:text-teal-400">
          start a run
        </Link>
        .
      </p>
    </div>
  );
}
