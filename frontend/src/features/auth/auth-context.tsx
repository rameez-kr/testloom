"use client";

import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

import { routes } from "@/shared/lib/routes";
import { apiFetchJson } from "@/shared/lib/api/http";
import type { AuthUserDto, OrgDto, TokenResponse } from "@/shared/types/api";

export type AuthUser = {
  email: string;
  name: string;
  orgName: string;
};

export type StoredSession = {
  accessToken: string;
  user: AuthUserDto;
  organization: OrgDto;
};

type ApiClient = {
  get: <T>(path: string) => Promise<T>;
  post: <T>(path: string, body?: unknown) => Promise<T>;
  patch: <T>(path: string, body?: unknown) => Promise<T>;
  put: <T>(path: string, body?: unknown) => Promise<T>;
  delete: (path: string) => Promise<void>;
};

type AuthContextValue = {
  user: AuthUser | null;
  organization: OrgDto | null;
  accessToken: string | null;
  loading: boolean;
  api: ApiClient | null;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  registerAccount: (input: {
    orgName: string;
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  setSessionFromTokenResponse: (data: TokenResponse) => void;
  logout: () => void;
};

const STORAGE_KEY = "testloom_session_v2";

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_EVENT = "testloom:auth";

function emitAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

function subscribeAuth(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(AUTH_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

let cachedSessionRaw: string | null | undefined;
let cachedSession: StoredSession | null = null;

function readStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedSessionRaw) return cachedSession;
    cachedSessionRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as StoredSession;
    if (
      typeof parsed.accessToken === "string" &&
      parsed.user &&
      typeof parsed.user.email === "string" &&
      parsed.organization &&
      typeof parsed.organization.name === "string"
    ) {
      cachedSession = parsed;
      return cachedSession;
    }
    cachedSession = null;
    return null;
  } catch {
    cachedSession = null;
    return null;
  }
}

function toDisplayUser(s: StoredSession): AuthUser {
  return {
    email: s.user.email,
    name: s.user.name,
    orgName: s.organization.name,
  };
}

function persistSession(session: StoredSession) {
  const raw = JSON.stringify(session);
  window.localStorage.setItem(STORAGE_KEY, raw);
  cachedSessionRaw = raw;
  cachedSession = session;
  emitAuthChanged();
}

function createApiClient(token: string): ApiClient {
  return {
    get: <T,>(path: string) =>
      apiFetchJson<T>(path, { method: "GET", accessToken: token }),
    post: <T,>(path: string, body?: unknown) =>
      apiFetchJson<T>(path, {
        method: "POST",
        body: body === undefined ? undefined : JSON.stringify(body),
        accessToken: token,
      }),
    patch: <T,>(path: string, body?: unknown) =>
      apiFetchJson<T>(path, {
        method: "PATCH",
        body: body === undefined ? undefined : JSON.stringify(body),
        accessToken: token,
      }),
    put: <T,>(path: string, body?: unknown) =>
      apiFetchJson<T>(path, {
        method: "PUT",
        body: body === undefined ? undefined : JSON.stringify(body),
        accessToken: token,
      }),
    delete: (path: string) =>
      apiFetchJson<void>(path, { method: "DELETE", accessToken: token }),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(
    subscribeAuth,
    readStoredSession,
    () => null,
  );

  const accessToken = session?.accessToken ?? null;

  const api = useMemo(
    () => (accessToken ? createApiClient(accessToken) : null),
    [accessToken],
  );

  const setSessionFromTokenResponse = useCallback((data: TokenResponse) => {
    persistSession({
      accessToken: data.access_token,
      user: data.user,
      organization: data.organization,
    });
  }, []);

  const loginWithPassword = useCallback(async (email: string, password: string) => {
    const data = await apiFetchJson<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setSessionFromTokenResponse(data);
  }, [setSessionFromTokenResponse]);

  const registerAccount = useCallback(
    async (input: {
      orgName: string;
      name: string;
      email: string;
      password: string;
    }) => {
      const data = await apiFetchJson<TokenResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          org_name: input.orgName,
          name: input.name,
          email: input.email,
          password: input.password,
        }),
      });
      setSessionFromTokenResponse(data);
    },
    [setSessionFromTokenResponse],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedSessionRaw = undefined;
    cachedSession = null;
    emitAuthChanged();
    window.location.href = routes.login;
  }, []);

  const user = session ? toDisplayUser(session) : null;
  const organization = session?.organization ?? null;

  const value = useMemo(
    () => ({
      user,
      organization,
      accessToken,
      loading: false,
      api,
      loginWithPassword,
      registerAccount,
      setSessionFromTokenResponse,
      logout,
    }),
    [
      user,
      organization,
      accessToken,
      api,
      loginWithPassword,
      registerAccount,
      setSessionFromTokenResponse,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
