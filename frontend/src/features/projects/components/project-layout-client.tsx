"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { ProjectSubnav } from "@/features/projects/components/project-subnav";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import type { ProjectDetailDto } from "@/shared/types/api";

export function ProjectLayoutClient({
  paramsPromise,
  children,
}: {
  paramsPromise: Promise<{ projectId: string }>;
  children: React.ReactNode;
}) {
  const { projectId } = use(paramsPromise);
  const { api } = useAuth();
  const [project, setProject] = useState<ProjectDetailDto | null | undefined>(undefined);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const p = await api.get<ProjectDetailDto>(`/projects/${projectId}`);
        if (!cancelled) setProject(p);
      } catch (e) {
        if (!cancelled) {
          if (e instanceof HttpError && e.status === 404) setProject(null);
          else setProject(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  if (project === undefined) {
    return (
      <div className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Loading project…
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Project not found in your organization.</p>
        <Link href={routes.projects} className="text-sm font-medium text-teal-700 underline dark:text-teal-400">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="border-b border-zinc-200 pb-2 dark:border-zinc-800">
        <p className="text-xs font-medium uppercase tracking-wide text-teal-700 dark:text-teal-400">
          Project
        </p>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{project.name}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{project.description}</p>
      </div>
      <ProjectSubnav projectId={projectId} />
      {children}
    </div>
  );
}
