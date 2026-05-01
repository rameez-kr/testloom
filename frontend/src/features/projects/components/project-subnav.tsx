"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/shared/lib/cn";
import { routes } from "@/shared/lib/routes";

type ProjectSubnavProps = {
  projectId: string;
};

export function ProjectSubnav({ projectId }: ProjectSubnavProps) {
  const pathname = usePathname();
  const tabs: {
    href: string;
    label: string;
    match: "exact" | "prefix";
  }[] = [
    { href: routes.project(projectId), label: "Overview", match: "exact" },
    { href: routes.projectImport(projectId), label: "Import", match: "prefix" },
    { href: routes.projectEnvironment(projectId), label: "Environment", match: "prefix" },
    { href: routes.projectGenerate(projectId), label: "Generate", match: "prefix" },
    { href: routes.projectScripts(projectId), label: "Scripts", match: "prefix" },
    { href: routes.projectRuns(projectId), label: "Runs", match: "prefix" },
  ];

  return (
    <div className="mb-8 border-b border-zinc-200 dark:border-zinc-800">
      <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Project">
        {tabs.map((tab) => {
          const active =
            tab.match === "exact"
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition",
                active
                  ? "border-teal-600 text-teal-800 dark:border-teal-400 dark:text-teal-200"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
