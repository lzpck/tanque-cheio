import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { useAutoFocus } from "../components/useAutoFocus";

// Tela de cadastro. Mesma estrutura do login, com o campo Nome a mais. Ao concluir, o
// usuário já fica logado (o AuthContext faz o login logo após criar a conta).
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // field diz QUAL campo causou o erro (para marcar só ele); null = erro geral, vindo da API.
  const [error, setError] = useState<{ message: string; field: "name" | "email" | "password" | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  useAutoFocus(nameRef);

  // Um campo só aparece como inválido se o erro é dele ou se é um erro geral.
  const invalid = (field: "name" | "email" | "password") =>
    error !== null && (error.field === null || error.field === field);

  // Mesma ideia do login: validação própria em português (o formulário usa noValidate).
  function validate(): { message: string; field: "name" | "email" | "password" } | null {
    if (!name.trim()) return { message: "Informe seu nome.", field: "name" };
    if (!email.trim()) return { message: "Informe seu e-mail.", field: "email" };
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return { message: "Esse e-mail parece incompleto. Confira se tem @ e o domínio, como em nome@exemplo.com.", field: "email" };
    }
    if (password.length < 8) {
      return { message: "A senha precisa ter pelo menos 8 caracteres.", field: "password" };
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      ({ name: nameRef, email: emailRef, password: passwordRef })[problem.field].current?.focus();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/", { replace: true });
    } catch (e) {
      setError({ message: e instanceof Error ? e.message : "Erro inesperado. Tente novamente.", field: null });
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Criar conta" band="Cadastro">
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="register-name">Nome</label>
          <input
            id="register-name"
            ref={nameRef}
            type="text"
            autoComplete="name"
            required
            aria-invalid={invalid("name") ? true : undefined}
            aria-describedby={invalid("name") ? "register-error" : undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="register-email">E-mail</label>
          <input
            id="register-email"
            ref={emailRef}
            type="email"
            autoComplete="email"
            required
            aria-invalid={invalid("email") ? true : undefined}
            aria-describedby={invalid("email") ? "register-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="register-password">Senha</label>
          <PasswordField
            id="register-password"
            ref={passwordRef}
            autoComplete="new-password"
            required
            minLength={8}
            aria-invalid={invalid("password") ? true : undefined}
            aria-describedby={invalid("password") ? "register-password-hint register-error" : "register-password-hint"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small id="register-password-hint" className="field__hint">
            Mínimo de 8 caracteres.
          </small>
        </div>
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Cadastrando…" : "Cadastrar"}
        </button>
        {error && (
          <p id="register-error" role="alert" className="alert">
            {error.message}
          </p>
        )}
        <p role="status" className="sr-only">
          {submitting ? "Cadastrando, aguarde." : ""}
        </p>
      </form>
      <p className="auth__switch">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </AuthLayout>
  );
}
