"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import type { RunnerDto, RunnerRegisterResponse } from "@/shared/types/api";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

function formatWhen(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function RunnerInstallPanel() {
  const { api } = useAuth();
  const [runners, setRunners] = useState<RunnerDto[] | null>(null);
  const [name, setName] = useState("workspace-agent");
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [lastToken, setLastToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    if (!api) return;
    try {
      const list = await api.get<RunnerDto[]>("/runners");
      setRunners(list);
    } catch {
      setRunners([]);
    }
  }, [api]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function registerRunner() {
    if (!api) {
      setRegisterError("Sign in required.");
      return;
    }
    setRegistering(true);
    setRegisterError(null);
    try {
      const res = await api.post<RunnerRegisterResponse>("/runners/register", { name: name.trim() || "agent" });
      setLastToken(res.install_token);
      await refresh();
    } catch (e) {
      setRegisterError(e instanceof HttpError ? e.message : "Registration failed");
    } finally {
      setRegistering(false);
    }
  }

  const displayToken = lastToken ?? "";
  const list = runners ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Register a runner</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Creates an agent record and returns a one-time install token. Store it securely; it is not shown again.
          </p>
          {registerError ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
              {registerError}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="runner-name" className="normal-case">
                Agent name
              </Label>
              <Input
                id="runner-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="workspace-agent"
              />
            </div>
            <Button type="button" disabled={registering || !api} onClick={() => void registerRunner()}>
              {registering ? "Registering…" : "Register & show token"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Install token</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Copy the token from your latest registration. Rotate by registering a new runner when needed.
          </p>
          <div className="flex flex-wrap gap-2">
            <Input
              readOnly
              value={displayToken}
              placeholder="Register a runner to receive a token"
              className="max-w-xl font-mono text-xs"
            />
            <Button
              type="button"
              variant="secondary"
              disabled={!displayToken}
              onClick={() => {
                void navigator.clipboard.writeText(displayToken);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Docker (example)</h2>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="normal-case">Bootstrap command</Label>
          <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
            {displayToken
              ? `docker run -e TL_AGENT_TOKEN='${displayToken}' \\\n  -e TL_CONTROL_PLANE=http://127.0.0.1:8000/v1 \\\n  ghcr.io/your-org/testloom-agent:latest`
              : `docker run -e TL_AGENT_TOKEN=<token-from-registration> \\\n  -e TL_CONTROL_PLANE=http://127.0.0.1:8000/v1 \\\n  ghcr.io/your-org/testloom-agent:latest`}
          </pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Registered agents</h2>
        </CardHeader>
        <CardContent>
          {runners === null ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : list.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No agents yet. Register one above.</p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {list.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">{r.name}</p>
                    <p className="font-mono text-xs text-zinc-500">{r.id}</p>
                  </div>
                  <div className="text-right text-xs text-zinc-500">
                    <p>Last heartbeat: {formatWhen(r.last_heartbeat_at)}</p>
                    <p>Registered: {formatWhen(r.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
