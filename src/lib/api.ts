const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string | null
): Promise<T> {
  const storedToken =
    token ?? (typeof window !== "undefined" ? localStorage.getItem("kazisafi_token") : null);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (storedToken) {
    headers["Authorization"] = `Bearer ${storedToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let errorMessage = `Request failed (${res.status})`;
    try {
      const errJson = await res.json();
      errorMessage = errJson.error || errJson.message || errorMessage;
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(errorMessage, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, token?: string | null) => request<T>("GET", path, undefined, token),
  post: <T>(path: string, body?: unknown, token?: string | null) =>
    request<T>("POST", path, body, token),
  put: <T>(path: string, body?: unknown, token?: string | null) =>
    request<T>("PUT", path, body, token),
  patch: <T>(path: string, body?: unknown, token?: string | null) =>
    request<T>("PATCH", path, body, token),
  delete: <T>(path: string, token?: string | null) =>
    request<T>("DELETE", path, undefined, token),
};