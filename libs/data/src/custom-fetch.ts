/**
 * Custom fetch instance for generated API client.
 *
 * Base URL resolution (first match wins):
 * 1. `window.__API_BASE_URL__` — set at runtime by the app layout (client)
 * 2. `process.env.API_URL` — runtime server env (not inlined by Next.js)
 * 3. `process.env.NEXT_PUBLIC_API_URL` — build-time fallback
 */

import { IS_DEMO } from "./demo/config";

const send = async (url: string, init: RequestInit): Promise<Response> =>
  IS_DEMO ? (await import("./demo/server")).demoFetch(url, init) : fetch(url, init);

let accessTokenGetter: (() => Promise<string | null>) | null = null;

/**
 * Set a function that returns the current access token (or null).
 * Used by the app to inject Bearer auth; call once at app init (e.g. in auth initialization).
 */
export function setAccessTokenGetter(getter: () => Promise<string | null>): void {
  accessTokenGetter = getter;
}

let onUnauthorized: (() => void) | null = null;

/**
 * Set a callback to run when any API response has status 401 (Unauthorized).
 * Used by the app to logout and redirect to signin; call once at app init.
 */
export function setOnUnauthorized(callback: () => void): void {
  onUnauthorized = callback;
}

type RuntimeWindow = Window & { __API_BASE_URL__?: string };

const stripTrailingSlash = (url: string): string => url.replace(/\/$/, "");

export const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    const fromWindow = (window as RuntimeWindow).__API_BASE_URL__;
    if (fromWindow) {
      return stripTrailingSlash(fromWindow);
    }
  }

  if (typeof process !== "undefined") {
    const fromRuntime = process.env.API_URL;
    if (fromRuntime) {
      return stripTrailingSlash(fromRuntime);
    }

    const fromPublic = process.env.NEXT_PUBLIC_API_URL;
    if (fromPublic) {
      return stripTrailingSlash(fromPublic);
    }
  }

  return "";
};

const buildUrl = (path: string): string => {
  const base = getBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
};

export const customFetch = async <T>(url: string, options: RequestInit): Promise<T> => {
  const requestUrl = buildUrl(url);
  const token = accessTokenGetter ? await accessTokenGetter() : null;
  const headers = new Headers(options?.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await send(requestUrl, { ...options, headers });

  const contentType = response.headers.get("content-type");
  let data: unknown;
  if (contentType?.includes("application/json")) {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined" && onUnauthorized) {
      onUnauthorized();
    }
    // Attach the HTTP status to object error bodies so downstream 401
    // reconciliation works even when `detail` is absent (bare/framework 401s).
    // Display-type dispatch (TOAST/ALERT/VALIDATION/ACTION) is handled globally in
    // the panel QueryClient cache `onError` (see apps/panel/lib/api), not here —
    // `libs/data` stays decoupled from the toast system.
    if (data && typeof data === "object") {
      (data as { status?: number }).status = response.status;
    }
    throw data;
  }

  return { data, status: response.status, headers: response.headers } as T;
};

export type ErrorType<Error> = Error & { status?: number; data?: unknown };
