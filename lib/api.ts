const raw = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
export const API_ORIGIN = raw.replace(/\/api$/, "");
export const API_URL = raw.endsWith("/api") ? raw : `${raw}/api`;

export class ApiError extends Error {
  status: number;
  payload: unknown;
  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

type Options = RequestInit & { token?: string | null };

async function getToken(): Promise<string | null> {
  try {
    const { authClient } = await import("./auth-client");
    const res = await authClient.token({ fetchOptions: { credentials: "include" } });
    return res.data?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Central API client. Sends the Better Auth session cookie AND (when
 * available) a verified JWT bearer token. On failure it never clears
 * credentials — a failed request must not log the user out.
 */
export async function api<T = unknown>(path: string, options: Options = {}): Promise<T> {
  const { token, headers, ...init } = options;
  const finalToken = token !== undefined ? token : await getToken();
  const res = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(finalToken ? { Authorization: `Bearer ${finalToken}` } : {}),
      ...(headers || {}),
    },
    ...init,
  });
  let body: unknown = null;
  try { body = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const message =
      (body as { message?: string })?.message || `Request failed (${res.status})`;
    throw new ApiError(res.status, message, body);
  }
  return body as T;
}

export const apiGet = <T = unknown>(path: string) => api<T>(path, { method: "GET" });
export const apiPost = <T = unknown>(path: string, data?: unknown) =>
  api<T>(path, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data) });
export const apiPatch = <T = unknown>(path: string, data?: unknown) =>
  api<T>(path, { method: "PATCH", body: data === undefined ? undefined : JSON.stringify(data) });
export const apiDelete = <T = unknown>(path: string) => api<T>(path, { method: "DELETE" });
