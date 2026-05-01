import { getClientEnv } from "@/shared/config/client-env";

import { HttpError } from "./errors";

export function getApiBaseUrl(): string {
  return getClientEnv().NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "");
}

function buildUrl(path: string): string {
  const base = getApiBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

type JsonOptions = RequestInit & {
  accessToken?: string | null;
};

export async function apiFetchJson<T>(
  path: string,
  init: JsonOptions = {},
): Promise<T> {
  const { accessToken, headers: hdrs, ...rest } = init;
  const headers = new Headers(hdrs);
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (
    rest.body != null &&
    typeof rest.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(buildUrl(path), {
    ...rest,
    headers,
    cache: "no-store",
  });

  const text = await res.text();
  if (res.status === 204 || res.status === 205) {
    return undefined as T;
  }
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    let detail = res.statusText;
    if (typeof data === "object" && data && "detail" in data) {
      const d = (data as { detail: unknown }).detail;
      detail = Array.isArray(d) ? JSON.stringify(d) : String(d);
    }
    throw new HttpError(detail || res.statusText, res.status, data);
  }

  return data as T;
}

export async function apiUploadFile(
  path: string,
  formData: FormData,
  accessToken: string,
): Promise<unknown> {
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(buildUrl(path), {
    method: "POST",
    body: formData,
    headers,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const detail =
      typeof data === "object" && data && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : res.statusText;
    throw new HttpError(detail || res.statusText, res.status, data);
  }

  return data;
}
