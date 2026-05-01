import { getClientEnv } from "@/shared/config/client-env";
import { HttpError } from "@/shared/lib/api/errors";

export type GatewayRequestOptions = {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

/**
 * Browser calls must go through the public gateway (or same-origin BFF). Never hardcode internal service hosts.
 */
export async function gatewayFetch<T>(
  options: GatewayRequestOptions,
): Promise<T> {
  const { NEXT_PUBLIC_API_BASE_URL } = getClientEnv();
  const base = NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "");
  const path = options.path.startsWith("/") ? options.path : `/${options.path}`;
  const url = `${base}${path}`;

  const res = await fetch(url, {
    method: options.method ?? "GET",
    signal: options.signal,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const contentType = res.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text();

  if (!res.ok) {
    throw new HttpError(
      typeof payload === "object" && payload && "message" in payload
        ? String((payload as { message: unknown }).message)
        : res.statusText,
      res.status,
      payload,
    );
  }

  return payload as T;
}
