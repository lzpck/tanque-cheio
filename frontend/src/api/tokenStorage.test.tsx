import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "../auth/AuthContext";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import { apiFetch } from "./client";
import { clearStoredToken, storeToken } from "./tokenStorage";

// Simula navegador com armazenamento bloqueado (modo privado, dados do site bloqueados):
// qualquer acesso ao localStorage lança erro.
function breakLocalStorage() {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
    throw new Error("blocked");
  });
}

function authorizationOf(fetchMock: ReturnType<typeof stubFetch>, call = 0) {
  const init = fetchMock.mock.calls[call][1] as RequestInit;
  return new Headers(init.headers).get("Authorization");
}

describe("token with unavailable localStorage", () => {
  beforeEach(breakLocalStorage);
  afterEach(() => {
    vi.restoreAllMocks();
    clearStoredToken();
  });

  it("keepsTokenInMemoryAndSendsItUntilCleared", async () => {
    const fetchMock = stubFetch(
      () => jsonResponse({}),
      () => jsonResponse({}),
    );

    storeToken("abc");
    await apiFetch("/api/cars");
    clearStoredToken();
    await apiFetch("/api/cars");

    expect(authorizationOf(fetchMock, 0)).toBe("Bearer abc");
    expect(authorizationOf(fetchMock, 1)).toBeNull();
  });

  it("loginStillAllowsAuthenticatedCallsWhenStorageThrows", async () => {
    const fetchMock = stubFetch(
      () => jsonResponse({ token: "tk-memoria" }),
      () => jsonResponse({}),
    );
    const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login("ana@example.com", "senha-forte-123");
    });
    await apiFetch("/api/cars");

    expect(result.current.token).toBe("tk-memoria");
    expect(authorizationOf(fetchMock, 1)).toBe("Bearer tk-memoria");
  });
});
