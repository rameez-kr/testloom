"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import type { EnvironmentDto } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";

type EnvironmentFormProps = {
  projectId: string;
};

export function EnvironmentForm({ projectId }: EnvironmentFormProps) {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [baseUrl, setBaseUrl] = useState("");
  const [runner, setRunner] = useState("hosted-azure");
  const [headers, setHeaders] = useState("{\n  \"Accept-Language\": \"en-US\"\n}");

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const env = await api.get<EnvironmentDto>(`/projects/${projectId}/environment`);
        if (cancelled) return;
        setBaseUrl(env.base_url);
        setRunner(env.default_runner);
        setHeaders(env.extra_headers_json ?? "{\n}");
      } catch {
        if (!cancelled) setError("Failed to load environment");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, projectId]);

  async function save() {
    if (!api) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await api.patch<EnvironmentDto>(`/projects/${projectId}/environment`, {
        base_url: baseUrl,
        default_runner: runner,
        extra_headers_json: headers,
      });
      setSaved(true);
    } catch (e) {
      setError(e instanceof HttpError ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading environment…</p>;
  }

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">Saved.</p>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Target</h2>
          <p className="text-xs text-zinc-500">Project ID: {projectId}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="base" className="normal-case">
              Base URL
            </Label>
            <Input id="base" type="url" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="runner" className="normal-case">
              Default runner
            </Label>
            <Select id="runner" value={runner} onChange={(e) => setRunner(e.target.value)}>
              <option value="hosted-azure">Hosted (Azure Container Apps Job)</option>
              <option value="self-hosted">Self-hosted agent</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="headers" className="normal-case">
              Extra headers (JSON)
            </Label>
            <Textarea id="headers" value={headers} onChange={(e) => setHeaders(e.target.value)} className="font-mono text-xs" />
          </div>
          <Button type="button" onClick={() => void save()} disabled={saving}>
            {saving ? "Saving…" : "Save environment"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Secrets (masked)</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-zinc-500">
            Real secrets are managed via the API / vault only. These fields are placeholders in the UI.
          </p>
          <div className="space-y-2">
            <Label htmlFor="user" className="normal-case">
              E2E user email
            </Label>
            <Input id="user" placeholder="••••••••" autoComplete="off" readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pass" className="normal-case">
              E2E password
            </Label>
            <Input id="pass" type="password" placeholder="••••••••" autoComplete="off" readOnly />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
