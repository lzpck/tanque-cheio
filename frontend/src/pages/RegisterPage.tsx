import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthLayout from "../components/AuthLayout";

// Tela de cadastro. Mesma estrutura do login, com o campo Nome a mais. Ao concluir, o
// usuário já fica logado (o AuthContext faz o login logo após criar a conta).
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Criar conta">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="register-name">Nome</label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-error" : undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="register-email">E-mail</label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="register-password">Senha</label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-password-hint register-error" : "register-password-hint"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small id="register-password-hint" className="field__hint">
            Mínimo de 8 caracteres.
          </small>
        </div>
        {error && (
          <p id="register-error" role="alert" className="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Cadastrando…" : "Cadastrar"}
        </button>
      </form>
      <p className="auth__switch">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </AuthLayout>
  );
}
