"use client";

import Editor from "@monaco-editor/react";
import { useSyncExternalStore } from "react";

import { cn } from "@/shared/lib/cn";

function subscribeDark(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getDarkSnapshot() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getDarkServerSnapshot() {
  return false;
}

type ScriptEditorPanelProps = {
  path: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  className?: string;
};

export function ScriptEditorPanel({
  path,
  value,
  onChange,
  readOnly = false,
  className,
}: ScriptEditorPanelProps) {
  const isDark = useSyncExternalStore(
    subscribeDark,
    getDarkSnapshot,
    getDarkServerSnapshot,
  );

  return (
    <div className={cn("overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800", className)}>
      <p className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        {path}
      </p>
      <Editor
        height="420px"
        language="typescript"
        theme={isDark ? "vs-dark" : "light"}
        path={path}
        value={value}
        onChange={(v: string | undefined) => onChange(v ?? "")}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          automaticLayout: true,
        }}
      />
    </div>
  );
}
