import { config } from "./config";
import type {
  ErrorResponse,
  FieldErrors,
  ListParams,
  PaginatedResponse,
  ResourceResponse,
  ValidationErrorResponse,
} from "./types";

const TOKEN_STORAGE_KEY = "jchurch.auth_token";

export function getToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setToken(token: string | null): void {
  if (typeof localStorage === "undefined") return;
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;
  readonly payload: unknown;

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.payload = payload;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }

  get isUnauthenticated(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

export function buildQuery(params: ListParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  params?: ListParams;
  signal?: AbortSignal;
  anonymous?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params, signal, anonymous = false } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };

  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (!anonymous && config.authMode === "token") {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const url = `${config.apiUrl}${path}${buildQuery(params)}`;

  const response = await fetch(url, {
    method,
    headers,
    signal,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: config.authMode === "sanctum" ? "include" : "same-origin",
  });

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new ApiError(response.status, text.slice(0, 300), {}, text);
    }
  }

  if (!response.ok) {
    if (response.status === 422) {
      const validation = payload as ValidationErrorResponse;
      throw new ApiError(
        422,
        validation?.message ?? "The given data was invalid.",
        validation?.errors ?? {},
        payload,
      );
    }
    const error = payload as ErrorResponse | null;
    throw new ApiError(
      response.status,
      error?.message ?? `Request failed with status ${response.status}`,
      {},
      payload,
    );
  }

  return payload as T;
}

export function getPaginated<T>(path: string, params?: ListParams, signal?: AbortSignal) {
  return request<PaginatedResponse<T>>(path, { params, signal });
}

export async function getOne<T>(path: string, params?: ListParams, signal?: AbortSignal) {
  const response = await request<ResourceResponse<T>>(path, { params, signal });
  return response.data;
}

export async function getMany<T>(path: string, params?: ListParams, signal?: AbortSignal) {
  const response = await request<ResourceResponse<T[]>>(path, { params, signal });
  return response.data;
}

export async function post<T>(path: string, body?: unknown, options: RequestOptions = {}) {
  const response = await request<ResourceResponse<T>>(path, { ...options, method: "POST", body });
  return response?.data;
}

export async function put<T>(path: string, body?: unknown) {
  const response = await request<ResourceResponse<T>>(path, { method: "PUT", body });
  return response.data;
}

export function destroy(path: string) {
  return request<void>(path, { method: "DELETE" });
}

export { request };
