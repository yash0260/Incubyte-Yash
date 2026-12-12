export type UserRole = "USER" | "ADMIN";
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
export interface AuthResponse {
  token: string;
  user: AuthUser;
}
export class ApiError extends Error {
  public constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

let token: string | null = localStorage.getItem("seatwise-token");
let unauthorizedHandler: (() => void) | undefined;
export function setToken(nextToken: string | null): void {
  token = nextToken;
  if (nextToken === null) localStorage.removeItem("seatwise-token");
  else localStorage.setItem("seatwise-token", nextToken);
}
export function onUnauthorized(handler: () => void): void {
  unauthorizedHandler = handler;
}
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL ?? "/api"}${path}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token === null ? {} : { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    },
  );
  const body: unknown = await response.json();
  if (!response.ok) {
    const error = body as { error?: { code?: string; message?: string } };
    if (response.status === 401) unauthorizedHandler?.();
    throw new ApiError(
      error.error?.code ?? "UNKNOWN_ERROR",
      error.error?.message ?? "Request failed.",
      response.status,
    );
  }
  return body as T;
}
