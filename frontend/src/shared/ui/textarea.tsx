import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/shared/lib/cn";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm transition placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-teal-500 dark:focus:ring-teal-500/20",
        className,
      )}
      {...props}
    />
  );
}
