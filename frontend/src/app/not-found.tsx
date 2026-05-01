import Link from "next/link";

import { routes } from "@/shared/lib/routes";
import { LinkButton } from "@/shared/ui/link-button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col justify-center px-4 py-16 text-center">
      <p className="text-sm font-medium text-teal-700 dark:text-teal-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        The project or resource may not exist in the API, or the link is wrong.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <LinkButton href={routes.home}>Home</LinkButton>
        <LinkButton href={routes.dashboard} variant="secondary">
          Dashboard
        </LinkButton>
      </div>
      <Link
        href={routes.projects}
        className="mt-6 text-sm text-teal-700 underline dark:text-teal-400"
      >
        View projects
      </Link>
    </div>
  );
}
