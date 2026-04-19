import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiRequestError,
  login,
  logout,
  refresh,
  type LoginRequest,
} from "./auth";

const API_BASE_URL = "http://localhost:3001";

describe("auth API helper", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", API_BASE_URL);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends login through the configured API base URL with JSON headers and cookie credentials", async () => {
    const fetchMock = mockJsonResponse({
      data: {
        accessToken: "access-token",
        tokenType: "Bearer",
        expiresIn: 900,
        user: {
          id: "user-id",
          email: "manager@example.com",
          firstName: "Store",
          lastName: "Manager",
        },
        stores: [],
      },
    });
    const request = {
      email: "manager@example.com",
      password: "password",
    } satisfies LoginRequest;

    await login(request);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/v1/auth/login`,
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify(request),
      }),
    );

    const [, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Headers;

    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("sends refresh with cookie credentials", async () => {
    const fetchMock = mockJsonResponse({
      data: {
        accessToken: "access-token",
        tokenType: "Bearer",
        expiresIn: 900,
      },
    });

    await refresh();

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/v1/auth/refresh`,
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({}),
      }),
    );
  });

  it("sends logout with bearer auth and cookie credentials", async () => {
    const fetchMock = mockJsonResponse({ data: { success: true } });

    await logout("access-token");

    const [, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Headers;

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/v1/auth/logout`,
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({}),
      }),
    );
    expect(headers.get("Authorization")).toBe("Bearer access-token");
  });

  it("maps API error envelopes to ApiRequestError", async () => {
    mockJsonResponse(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Invalid credentials.",
          details: { field: "email" },
        },
      },
      { ok: false, status: 401 },
    );

    await expect(
      login({ email: "manager@example.com", password: "wrong" }),
    ).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Invalid credentials.",
      details: { field: "email" },
    } satisfies Partial<ApiRequestError>);
  });
});

function mockJsonResponse(payload: unknown, init?: { ok?: boolean; status?: number }) {
  const response = {
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: vi.fn().mockResolvedValue(payload),
  } as unknown as Response;
  const fetchMock = vi.fn().mockResolvedValue(response);

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}
