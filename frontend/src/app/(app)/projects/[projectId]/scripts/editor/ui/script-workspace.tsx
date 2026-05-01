"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";

const ScriptEditorPanel = dynamic(
  () =>
    import("@/features/scripts/components/script-editor-panel").then(
      (m) => m.ScriptEditorPanel,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[420px] items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
        Loading editor…
      </div>
    ),
  },
);

export type WorkspaceScriptFile = {
  path: string;
  content: string;
  source: "template" | "llm" | "manual";
};

type ScriptWorkspaceProps = {
  projectId: string;
  files: WorkspaceScriptFile[];
  initialPath: string;
  initialContent: string;
};

export function ScriptWorkspace({
  projectId,
  files,
  initialPath,
  initialContent,
}: ScriptWorkspaceProps) {
  const { api } = useAuth();
  const map = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of files) m.set(f.path, f.content);
    return m;
  }, [files]);

  const paths = useMemo(() => {
    const ps = files.map((f) => f.path);
    if (!ps.includes(initialPath)) ps.unshift(initialPath);
    return ps;
  }, [files, initialPath]);

  const [activePath, setActivePath] = useState(initialPath);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const d: Record<string, string> = {};
    for (const [path, c] of map) d[path] = c;
    if (!d[initialPath]) d[initialPath] = initialContent;
    return d;
  });
  const [savedHint, setSavedHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const value = drafts[activePath] ?? "";

  const saveDraft = useCallback(async () => {
    if (!api) {
      setError("Sign in to save.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const q = encodeURIComponent(activePath);
      await api.put(`/projects/${projectId}/scripts/resolve?path=${q}`, {
        content: value,
        source: "manual",
      });
      setSavedHint(`Saved ${activePath} to the API.`);
      setTimeout(() => setSavedHint(null), 4000);
    } catch (e) {
      setSavedHint(null);
      setError(e instanceof HttpError ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [api, projectId, activePath, value]);

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <p className="border-b border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-500 dark:border-zinc-800">
          Files · {projectId}
        </p>
        <ul className="p-2">
          {paths.map((p) => (
            <li key={p}>
              <button
                type="button"
                onClick={() => setActivePath(p)}
                className={cn(
                  "w-full truncate rounded-md px-2 py-1.5 text-left font-mono text-xs transition",
                  p === activePath
                    ? "bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-100"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900",
                )}
              >
                {p}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={saving} onClick={() => void saveDraft()}>
            {saving ? "Saving…" : "Save draft"}
          </Button>
          <Button type="button" variant="secondary" disabled title="Not available in this build">
            Regenerate from IR
          </Button>
        </div>
        {error ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
            {error}
          </p>
        ) : null}
        {savedHint ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400">{savedHint}</p>
        ) : null}
        <ScriptEditorPanel
          path={activePath}
          value={value}
          onChange={(next) => setDrafts((d) => ({ ...d, [activePath]: next }))}
        />
      </div>
    </div>
  );
}
