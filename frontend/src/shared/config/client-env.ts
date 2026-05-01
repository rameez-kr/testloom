import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("TestLoom"),
  /** FastAPI base including `/v1` (e.g. http://127.0.0.1:8000/v1) */
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default("http://127.0.0.1:8000/v1"),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

let cached: ClientEnv | null = null;

export function getClientEnv(): ClientEnv {
  if (cached) return cached;
  cached = clientEnvSchema.parse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      process.env.NEXT_PUBLIC_API_GATEWAY_URL,
  });
  return cached;
}
