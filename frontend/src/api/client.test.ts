import { describe, expect, it, vi } from "vitest";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import { ApiError, apiFetch, setUnauthorizedHandler } from "./client";

const TOKEN_KEY = "tanque-cheio.token";

describe("apiFetch", () => {
  it("addsAuthorizationHeaderWhenTokenExists", async () => {
    localStorage.setItem(TOKEN_KEY, "meu-token");
    const fetchMock = stubFetch(() => jsonResponse({ ok: true }));

    await apiFetch("/api/cars");

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer meu-token");
  });

  it("sendsJsonBodyWithContentType", async () => {
    const fetchMock = stubFetch(() => jsonResponse({ ok: true }));

    await apiFetch("/api/cars", { method: "POST", body: JSON.stringify({ name: "Uno" }) });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });

  it("returnsUndefinedOn204", async () => {
    stubFetch(() => new Response(null, { status: 204 }));
    await expect(apiFetch("/api/cars/1", { method: "DELETE" })).resolves.toBeUndefined();
  });

  it("throwsApiErrorWithServerMessage", async () => {
    stubFetch(() => jsonResponse({ error: "E-mail já cadastrado." }, 409));

    const error = await apiFetch<never>("/api/auth/register").catch((e: ApiError) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.message).toBe("E-mail já cadastrado.");
  });

  it("usesGenericMessageWhenNetworkFails", async () => {
    stubFetch(() => Promise.reject(new TypeError("Failed to fetch")));

    const error = await apiFetch<never>("/api/cars").catch((e: ApiError) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Não foi possível falar com o servidor. Tente novamente.");
  });

  it("clearsSessionAndCallsHandlerOn401WithToken", async () => {
    localStorage.setItem(TOKEN_KEY, "expirado");
    stubFetch(() => jsonResponse({ error: "Não autenticado" }, 401));
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    await expect(apiFetch("/api/cars")).rejects.toBeInstanceOf(ApiError);

    expect(handler).toHaveBeenCalledOnce();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    setUnauthorizedHandler(null);
  });

  it("doesNotRedirectOn401FromLoginCall", async () => {
    // Mesmo com um token velho guardado: em /api/auth/* o 401 só significa "senha errada".
    localStorage.setItem(TOKEN_KEY, "velho");
    stubFetch(() => jsonResponse({ error: "E-mail ou senha incorretos." }, 401));
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    await expect(apiFetch("/api/auth/login", { method: "POST", body: "{}" })).rejects.toThrow(
      "E-mail ou senha incorretos.",
    );

    expect(handler).not.toHaveBeenCalled();
    expect(localStorage.getItem(TOKEN_KEY)).toBe("velho");
    setUnauthorizedHandler(null);
  });
});
