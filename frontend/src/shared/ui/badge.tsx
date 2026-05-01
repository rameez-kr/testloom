import type { HTMLAttributes } from "react";

import { cn } from "@/shared/lib/cn";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        tone === "neutral" &&
          "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
        tone === "success" &&
          "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200",
        tone === "warning" &&
          "bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
        tone === "danger" &&
          "bg-red-100 text-red-900 dark:bg-red-950/80 dark:text-red-100",
        tone === "info" &&
          "bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100",
        className,
      )}
      {...props}
    />
  );
}
