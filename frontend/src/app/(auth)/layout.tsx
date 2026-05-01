import Link from "next/link";

import { getClientEnv } from "@/shared/config/client-env";
import { routes } from "@/shared/lib/routes";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appName = getClientEnv().NEXT_PUBLIC_APP_NAME;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white/90 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950/90">
        <Link
          href={routes.home}
          className="text-sm font-semibold text-zinc-900 dark:text-zinc-50"
        >
          {appName}
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          {children}
        </div>
      </div>
    </div>
  );
}
