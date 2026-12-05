import { vi } from "vitest";

// Cria uma resposta JSON como a API devolveria. Cada chamada gera um Response novo porque
// o corpo de um Response só pode ser lido uma vez.
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// Troca o fetch global por um falso: em vez de ir à rede, devolve o que o teste mandar.
// Assim os testes são rápidos e não dependem do backend estar no ar.
export function stubFetch(...responses: Array<() => Response | Promise<Response>>) {
  const fetchMock = vi.fn();
  responses.forEach((make) => fetchMock.mockImplementationOnce(() => make()));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// Variante para telas que fazem VÁRIAS chamadas ao mesmo tempo (como o painel): em vez de
// depender da ORDEM das respostas, cada resposta é escolhida pelo método + caminho da URL.
// Chave no formato "GET /api/settings". O valor pode ser o corpo JSON ou uma função que
// recebe o pedido e devolve uma Response (para simular erros).
export function stubFetchByRoute(routes: Record<string, unknown | ((init?: RequestInit) => Response)>) {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const key = `${init?.method ?? "GET"} ${url.pathname}`;
    if (!(key in routes)) {
      return Promise.resolve(jsonResponse({ error: `rota não prevista no teste: ${key}` }, 500));
    }
    const route = routes[key];
    return Promise.resolve(typeof route === "function" ? route(init) : jsonResponse(route));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
