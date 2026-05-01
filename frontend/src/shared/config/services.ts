/**
 * Logical microservice identifiers. Backend URLs are resolved server-side only
 * (see server/service-urls.ts) so credentials and internal network layout stay off the client.
 */
export const SERVICE_IDS = [
  "api-gateway",
  "identity",
  "projects",
  "codegen",
  "runner",
  "artifacts",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];
