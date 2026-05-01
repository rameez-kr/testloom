"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { HttpError } from "@/shared/lib/api/errors";
import { routes } from "@/shared/lib/routes";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

export function RegisterForm() {
  const { registerAccount } = useAuth();
  const router = useRouter();

  const [orgName, setOrgName] = useState("My QA Team");
  const [name, setName] = useState("Alex River");
  const [email, setEmail] = useState("alex@company.com");
  const [password, setPassword] = useState("demo-password");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (orgName.trim().length < 2 || name.trim().length < 2) {
      setError("Organization and name are required.");
      return;
    }
    if (email.trim().length < 3 || password.length < 3) {
      setError("Use a valid email and password.");
      return;
    }
    setPending(true);
    try {
      await registerAccount({
        orgName: orgName.trim(),
        name: name.trim(),
        email: email.trim(),
        password,
      });
      router.replace(routes.dashboard);
    } catch (err) {
      const msg =
        err instanceof HttpError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Registration failed";
      setError(msg);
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
        <Label htmlFor="org" className="normal-case">
          Organization name
        </Label>
        <Input id="org" name="org" value={orgName} onChange={(ev) => setOrgName(ev.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name" className="normal-case">
          Your name
        </Label>
        <Input id="name" name="name" value={name} onChange={(ev) => setName(ev.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="normal-case">
          Work email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="normal-case">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating…" : "Create workspace"}
      </Button>
      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        Already joined?{" "}
        <Link href={routes.login} className="font-medium text-teal-700 underline dark:text-teal-400">
          Sign in
        </Link>
      </p>
    </form>
  );
}
