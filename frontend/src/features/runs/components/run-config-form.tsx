"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import type { RunDto } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";

type RunConfigFormProps = {
  projectId: string;
};

export function RunConfigForm({ projectId }: RunConfigFormProps) {
  const router = useRouter();
  const { api } = useAuth();
  const [runner, setRunner] = useState<"hosted-azure" | "self-hosted">("hosted-azure");
  const [label, setLabel] = useState("Nightly smoke");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!api) {
      setError("Sign in required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const run = await api.post<RunDto>(`/projects/${projectId}/runs`, {
        runner_type: runner,
        label,
        notes: notes.trim() || null,
      });
      router.push(routes.projectRun(projectId, run.id));
    } catch (err) {
      setError(err instanceof HttpError ? err.message : "Failed to enqueue run");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Runner</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="runner" className="normal-case">
              Location
            </Label>
            <Select
              id="runner"
              value={runner}
              onChange={(e) => setRunner(e.target.value as "hosted-azure" | "self-hosted")}
            >
              <option value="hosted-azure">Hosted — Azure</option>
              <option value="self-hosted">Self-hosted agent</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="label" className="normal-case">
              Run label
            </Label>
            <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes" className="normal-case">
              Notes (optional)
            </Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Confirmation</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            I confirm scripts are reviewed, secrets are scoped to this environment, and the target URL is
            correct for this tenant.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" required className="rounded border-zinc-300" />
            Required before enqueue
          </label>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Enqueueing…" : "Enqueue run"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Back
        </Button>
      </div>
    </form>
  );
}
