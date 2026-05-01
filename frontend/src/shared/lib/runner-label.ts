/** Human label for `runner_type` values from the API. */
export function runnerTypeLabel(t: string): string {
  if (t === "hosted-azure") return "Hosted";
  if (t === "self-hosted") return "Self-hosted";
  return t;
}
