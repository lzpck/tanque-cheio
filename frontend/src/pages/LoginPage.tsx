import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// Tela de login. Marcação semântica e sem estilo de propósito (o visual vem depois).
// Cada campo é um "componente controlado": o valor que aparece vem do estado do React, e
// cada tecla digitada atualiza esse estado.
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Sem isso o navegador recarregaria a página ao enviar o formulário.
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (e) {
      // apiFetch sempre lança ApiError, cuja mensagem já vem em português.
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Entrar</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email">E-mail</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="login-password">Senha</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {/* role="alert" faz leitores de tela anunciarem a mensagem assim que ela surge. */}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          Entrar
        </button>
      </form>
      <p>
        Ainda não tem conta? <Link to="/register">Criar conta</Link>
      </p>
    </main>
  );
}
