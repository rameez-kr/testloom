import "server-only";

import type { ServiceId } from "@/shared/config/services";
import { getServerEnv } from "@/shared/config/server/env";

const optionalUrl = (value: string | undefined): string | undefined => {
  if (value == null || value === "") return undefined;
  return value;
};

/**
 * Resolves the base URL for calls to a backing service. Prefer routing through
 * `api-gateway` in production; direct URLs are for local dev or mesh debugging.
 */
export function getServiceBaseUrl(serviceId: ServiceId): string {
  const env = getServerEnv();
  const gateway = optionalUrl(env.API_GATEWAY_URL);

  if (serviceId === "api-gateway") {
    if (!gateway) {
      throw new Error(
        "API_GATEWAY_URL is not set. Define it for server-side API calls.",
      );
    }
    return gateway.replace(/\/$/, "");
  }

  const direct: Partial<Record<ServiceId, string | undefined>> = {
    identity: optionalUrl(env.SERVICE_IDENTITY_URL),
    projects: optionalUrl(env.SERVICE_PROJECTS_URL),
    codegen: optionalUrl(env.SERVICE_CODEGEN_URL),
    runner: optionalUrl(env.SERVICE_RUNNER_URL),
    artifacts: optionalUrl(env.SERVICE_ARTIFACTS_URL),
  };

  const base = direct[serviceId];
  if (base) return base.replace(/\/$/, "");

  if (gateway) {
    return `${gateway.replace(/\/$/, "")}/${serviceId}`;
  }

  throw new Error(
    `No URL for service "${serviceId}". Set SERVICE_${serviceId.toUpperCase().replace("-", "_")}_URL or API_GATEWAY_URL.`,
  );
}
