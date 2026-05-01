"use client";

import type { DragEvent, ReactNode } from "react";
import { useCallback, useState } from "react";

import { cn } from "@/shared/lib/cn";

type FileDropzoneProps = {
  accept?: string;
  onFile: (file: File) => void;
  label: string;
  hint?: string;
  className?: string;
  children?: ReactNode;
};

export function FileDropzone({
  accept = ".xlsx,.xls",
  onFile,
  label,
  hint,
  className,
  children,
}: FileDropzoneProps) {
  const [over, setOver] = useState(false);

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setOver(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const allowed = accept
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const name = file.name.toLowerCase();
      const ok =
        allowed.length === 0 ||
        allowed.some((pat) => (pat.startsWith(".") ? name.endsWith(pat) : false));
      if (ok) onFile(file);
    },
    [onFile, accept],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onDragEnter={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "relative rounded-xl border-2 border-dashed px-6 py-10 text-center transition",
        over
          ? "border-teal-500 bg-teal-50/50 dark:border-teal-500 dark:bg-teal-950/20"
          : "border-zinc-300 bg-zinc-50/30 dark:border-zinc-600 dark:bg-zinc-900/30",
        className,
      )}
    >
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{label}</p>
      {hint ? (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
      ) : null}
      {children}
    </div>
  );
}
