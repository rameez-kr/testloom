import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .optional()
    .default("development"),
  API_GATEWAY_URL: z.string().url().optional(),
  SERVICE_IDENTITY_URL: z.string().url().optional(),
  SERVICE_PROJECTS_URL: z.string().url().optional(),
  SERVICE_CODEGEN_URL: z.string().url().optional(),
  SERVICE_RUNNER_URL: z.string().url().optional(),
  SERVICE_ARTIFACTS_URL: z.string().url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  cached = serverEnvSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    API_GATEWAY_URL: process.env.API_GATEWAY_URL,
    SERVICE_IDENTITY_URL: process.env.SERVICE_IDENTITY_URL,
    SERVICE_PROJECTS_URL: process.env.SERVICE_PROJECTS_URL,
    SERVICE_CODEGEN_URL: process.env.SERVICE_CODEGEN_URL,
    SERVICE_RUNNER_URL: process.env.SERVICE_RUNNER_URL,
    SERVICE_ARTIFACTS_URL: process.env.SERVICE_ARTIFACTS_URL,
  });
  return cached;
}
