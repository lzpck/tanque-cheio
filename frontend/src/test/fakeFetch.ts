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
