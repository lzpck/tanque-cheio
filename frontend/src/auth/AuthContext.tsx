// Sessão do usuário (quem está logado) compartilhada por todo o app.
//
// Conceitos usados aqui, em uma frase cada:
// - Componente: uma função que devolve um pedaço de tela; telas grandes são montadas
//   encaixando componentes pequenos, como peças de Lego.
// - Estado (useState): a "memória" de um componente; quando ela muda, o React redesenha
//   a tela com o valor novo. Aqui, a memória guarda o token.
// - Contexto: um "quadro de avisos" que qualquer componente abaixo do provider consegue
//   ler, sem precisar repassar o dado de pai para filho em cada nível.
// - Hook (useAuth, useState...): função especial do React, de nome "use...", que dá a um
//   componente acesso a recursos como estado e contexto.
//
// O que acontece num login: a tela chama login(email, senha) -> apiFetch faz POST em
// /api/auth/login -> a API devolve {token} -> guardamos o token no localStorage (para
// sobreviver ao F5) e no estado (para o React redesenhar) -> as telas que dependem do
// token, como a ProtectedRoute, reagem sozinhas.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { apiFetch, setUnauthorizedHandler } from "../api/client";
import { clearStoredToken, getStoredToken, storeToken } from "../api/tokenStorage";

interface AuthContextValue {
  token: string | null;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface TokenResponse {
  token: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Passar uma função ao useState ("lazy initializer") faz a leitura do localStorage
  // acontecer só na primeira vez, e não a cada redesenho da tela.
  const [token, setToken] = useState<string | null>(() => getStoredToken());

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiFetch<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    storeToken(response.token);
    setToken(response.token);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      // A API de cadastro devolve só os dados do usuário, sem token. Para quem acabou de
      // se cadastrar não precisar digitar tudo de novo, entramos com as mesmas credenciais.
      await login(email, password);
    },
    [login],
  );

  // Liga o aviso de "sessão expirada" do apiFetch ao nosso logout (veja client.ts).
  // O return desfaz a ligação quando o provider sai da tela.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // useMemo evita criar um objeto novo a cada desenho, o que redesenharia sem necessidade
  // todos os componentes que leem o contexto.
  const value = useMemo(
    () => ({ token, login, register, logout }),
    [token, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth precisa ser usado dentro de um <AuthProvider>.");
  }
  return context;
}
