import type { paths } from "api-types";
import { getApiBaseUrl } from "./config";

type LoginOperation = paths["/v1/auth/login"]["post"];
type RefreshOperation = paths["/v1/auth/refresh"]["post"];
type LogoutOperation = paths["/v1/auth/logout"]["post"];

export type LoginRequest =
  LoginOperation["requestBody"]["content"]["application/json"];
export type LoginResponse =
  LoginOperation["responses"][200]["content"]["application/json"];
export type RefreshResponse =
  RefreshOperation["responses"][200]["content"]["application/json"];
export type LogoutResponse =
  LogoutOperation["responses"][200]["content"]["application/json"];

type ApiErrorPayload = {
  error?: {
    code?: unknown;
    message?: unknown;
    details?: unknown;
  };
};

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor({
    status,
    code,
    message,
    details,
  }: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
  }) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function login(request: LoginRequest) {
  return apiRequest<LoginResponse>("/v1/auth/login", {
    method: "POST",
    body: request,
  });
}

export async function refresh() {
  return apiRequest<RefreshResponse>("/v1/auth/refresh", {
    method: "POST",
    body: {},
  });
}

export async function logout(accessToken: string) {
  return apiRequest<LogoutResponse>("/v1/auth/logout", {
    method: "POST",
    accessToken,
    body: {},
  });
}

async function apiRequest<ResponseBody>(
  path: string,
  options: {
    method: "POST";
    accessToken?: string;
    body?: unknown;
  },
): Promise<ResponseBody> {
  const headers = new Headers({
    Accept: "application/json",
  });

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (options.accessToken) {
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method,
    headers,
    credentials: "include",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const payload = await parseJson(response);

  if (!response.ok) {
    throw toApiRequestError(response, payload);
  }

  return payload as ResponseBody;
}

async function parseJson(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch {
    return undefined;
  }
}

function toApiRequestError(response: Response, payload: unknown) {
  const errorPayload = payload as ApiErrorPayload;
  const code =
    typeof errorPayload?.error?.code === "string"
      ? errorPayload.error.code
      : "REQUEST_FAILED";
  const message =
    typeof errorPayload?.error?.message === "string"
      ? errorPayload.error.message
      : `Request failed with status ${response.status}.`;

  return new ApiRequestError({
    status: response.status,
    code,
    message,
    details: errorPayload?.error?.details,
  });
}
