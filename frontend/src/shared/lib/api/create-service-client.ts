import "server-only";

import { getServiceBaseUrl } from "@/shared/config/server/service-urls";
import type { ServiceId } from "@/shared/config/services";
import { HttpError } from "@/shared/lib/api/errors";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ServiceRequestOptions = {
  path: string;
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

function buildUrl(base: string, path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

/**
 * Typed fetch wrapper for a single microservice. Use only from Server Components,
 * Server Actions, or Route Handlers — never import into client bundles.
 */
export function createServiceClient(serviceId: ServiceId) {
  const base = getServiceBaseUrl(serviceId);

  return async function serviceRequest<T>(
    options: ServiceRequestOptions,
  ): Promise<T> {
    const { path, method = "GET", body, headers, signal } = options;
    const url = buildUrl(base, path);

    const res = await fetch(url, {
      method,
      signal,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await res.json().catch(() => null) : await res.text();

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
  };
}
