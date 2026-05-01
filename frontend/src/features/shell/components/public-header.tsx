import Link from "next/link";

import { getClientEnv } from "@/shared/config/client-env";
import { cn } from "@/shared/lib/cn";
import { routes } from "@/shared/lib/routes";

export function PublicHeader() {
  const { NEXT_PUBLIC_APP_NAME } = getClientEnv();

  return (
    <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href={routes.home}
          className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          {NEXT_PUBLIC_APP_NAME}
        </Link>
        <nav
          className="flex items-center gap-3 text-sm"
          aria-label="Marketing"
        >
          <Link
            href={routes.login}
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            Sign in
          </Link>
          <Link
            href={routes.register}
            className={cn(
              "inline-flex h-8 items-center justify-center rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200",
            )}
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}
