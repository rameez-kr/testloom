import { routes } from "@/shared/lib/routes";
import { LinkButton } from "@/shared/ui/link-button";

const pillars = [
  {
    title: "Import & generate",
    body: "Excel test cases → structured IR → Playwright tests with template and LLM assistance.",
  },
  {
    title: "Edit & approve",
    body: "Review scripts in the editor, lock critical steps, then confirm before any run.",
  },
  {
    title: "Run anywhere",
    body: "Hosted runners or your own agent; results and artifacts back in one place.",
  },
] as const;

export function HomePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-16 sm:px-6">
      <section className="space-y-6">
        <p className="text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
          TestLoom · multi-tenant SaaS
        </p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          From spreadsheet rows to Playwright runs—with guardrails.
        </h1>
        <p className="max-w-2xl text-pretty text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          The web app talks to your API gateway from the browser. Internal microservice URLs stay on the
          server. Orchestrate import, hybrid codegen, editing, and hybrid runners in one workspace.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href={routes.register}>Create workspace</LinkButton>
          <LinkButton href={routes.login} variant="secondary">
            Sign in
          </LinkButton>
          <LinkButton href={routes.dashboard} variant="ghost">
            Open dashboard (after sign in)
          </LinkButton>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        {pillars.map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/40"
          >
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {item.body}
            </p>
          </article>
        ))}
      </section>

      <footer className="border-t border-zinc-200 pt-8 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
        <p>
          Screens cover auth, dashboard, projects, import, environment secrets, codegen review, script
          editor, run configuration, and results—backed by the local FastAPI service when{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">NEXT_PUBLIC_API_BASE_URL</code> points at it.
        </p>
      </footer>
    </div>
  );
}
