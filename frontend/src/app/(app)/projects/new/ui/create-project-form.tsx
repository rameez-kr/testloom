"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import type { ProjectDetailDto } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";

export function CreateProjectForm() {
  const { api } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("My web app");
  const [description, setDescription] = useState("Smoke tests for staging");
  const [targetUrl, setTargetUrl] = useState("https://staging.example.com");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!api) return;
    setPending(true);
    try {
      const created = await api.post<ProjectDetailDto>("/projects", {
        name,
        description,
        target_url: targetUrl,
      });
      router.push(routes.project(created.id));
    } catch (err) {
      setError(
        err instanceof HttpError ? err.message : err instanceof Error ? err.message : "Create failed",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="name" className="normal-case">
          Project name
        </Label>
        <Input id="name" value={name} onChange={(ev) => setName(ev.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc" className="normal-case">
          Description
        </Label>
        <Textarea id="desc" value={description} onChange={(ev) => setDescription(ev.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="url" className="normal-case">
          Default target URL
        </Label>
        <Input
          id="url"
          type="url"
          value={targetUrl}
          onChange={(ev) => setTargetUrl(ev.target.value)}
          required
        />
      </div>
      <Button type="submit" disabled={pending || !api}>
        {pending ? "Creating…" : "Create & open project"}
      </Button>
    </form>
  );
}
