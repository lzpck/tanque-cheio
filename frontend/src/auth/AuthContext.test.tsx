import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { apiFetch } from "../api/client";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import { AuthProvider, useAuth } from "./AuthContext";

const TOKEN_KEY = "tanque-cheio.token";

// Um "hook" só funciona dentro de um componente; renderHook cria um componente descartável
// e o wrapper o envolve no AuthProvider, como o main.tsx faz no app de verdade.
const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

describe("AuthContext", () => {
  it("loginStoresTokenInLocalStorage", async () => {
    stubFetch(() => jsonResponse({ token: "abc.def.ghi" }));
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.token).toBeNull();

    await act(async () => {
      await result.current.login("ana@example.com", "senha-forte-123");
    });

    expect(result.current.token).toBe("abc.def.ghi");
    expect(localStorage.getItem(TOKEN_KEY)).toBe("abc.def.ghi");
  });

  it("logoutClearsToken", async () => {
    localStorage.setItem(TOKEN_KEY, "token-antigo");
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.token).toBe("token-antigo"); // lido do localStorage ao iniciar

    act(() => result.current.logout());

    expect(result.current.token).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("registerCreatesAccountAndThenLogsIn", async () => {
    const fetchMock = stubFetch(
      () => jsonResponse({ id: 1, name: "Ana", email: "ana@example.com" }, 201),
      () => jsonResponse({ token: "novo-token" }),
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.register("Ana", "ana@example.com", "senha-forte-123");
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/auth\/register$/);
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/auth\/login$/);
    expect(result.current.token).toBe("novo-token");
  });

  it("unauthorizedResponseOnAuthenticatedRequestLogsOut", async () => {
    localStorage.setItem(TOKEN_KEY, "token-expirado");
    stubFetch(() => jsonResponse({ error: "Sessão expirada" }, 401));
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await expect(apiFetch("/api/cars")).rejects.toThrow("Sessão expirada");
    });

    expect(result.current.token).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("useAuthOutsideProviderThrowsClearError", () => {
    // Ao falhar a renderização, o React imprime o erro no console e o jsdom o repassa como
    // evento "error" da janela. Silenciamos os dois só neste teste, que falha de propósito.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const swallow = (e: ErrorEvent) => e.preventDefault();
    window.addEventListener("error", swallow);
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
    window.removeEventListener("error", swallow);
    spy.mockRestore();
  });
});
