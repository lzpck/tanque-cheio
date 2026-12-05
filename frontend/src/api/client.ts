// Único lugar do front-end que conversa com a API (o backend Spring Boot).
// Centralizar isso evita repetir em cada tela o endereço, o token e o tratamento de erro.
import { clearStoredToken, getStoredToken } from "./tokenStorage";

// O endereço da API vem de uma variável de ambiente do Vite (arquivo .env). Sem ela, usamos
// o endereço de desenvolvimento, para o app funcionar logo depois de clonar o projeto.
const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const NETWORK_ERROR_MESSAGE = "Não foi possível falar com o servidor. Tente novamente.";

/** Erro de uma chamada à API: guarda o código HTTP (ex.: 401, 409) e a mensagem em português. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Quando o servidor responde 401 a uma chamada que levava token, a sessão acabou (o token
// vale 1 hora). Alguém precisa limpar o estado do React e mandar o usuário ao /login. Mas
// este arquivo não é React: ele não enxerga o estado nem o roteador. Em vez de ele fazer
// "window.location = '/login'" (que recarrega a página inteira e fura o roteador), quem
// conhece o React se registra aqui como ouvinte: o AuthProvider entrega a própria função
// logout. Analogia: um alarme de incêndio que não apaga o fogo, só avisa quem sabe apagar.
// Alternativa descartada: apiFetch importar o contexto do React, o que misturaria as duas
// camadas e impediria usar apiFetch fora de componentes.
type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

/**
 * Faz uma chamada JSON à API e devolve o corpo já convertido para o tipo T.
 * - Anexa "Authorization: Bearer <token>" quando há login (exceto em /api/auth/*).
 * - Resposta 204 (sem corpo) devolve undefined.
 * - Resposta fora de 2xx vira um ApiError com a mensagem enviada pelo servidor.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && init.body !== null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Nas rotas de login/cadastro um 401 significa "senha errada", não "sessão expirada";
  // por isso elas nunca levam token e nunca disparam o aviso de sessão expirada.
  const isAuthCall = path.startsWith("/api/auth/");
  const token = isAuthCall ? null : getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    // fetch só rejeita quando a rede falha (servidor fora do ar, sem internet, CORS).
    throw new ApiError(0, NETWORK_ERROR_MESSAGE);
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearStoredToken();
      unauthorizedHandler?.();
    }
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// A API sempre responde erros como {"error": "mensagem"}; se vier outra coisa (página de
// erro de um proxy, por exemplo), cai na mensagem genérica.
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
      return body.error;
    }
  } catch {
    // corpo vazio ou não-JSON
  }
  return NETWORK_ERROR_MESSAGE;
}
