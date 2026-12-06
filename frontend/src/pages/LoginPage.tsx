import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { useAutoFocus } from "../components/useAutoFocus";

// Tela de login. A aparência (a "placa") vem do AuthLayout e do global.css; aqui fica só o
// comportamento. Cada campo é um "componente controlado": o valor que aparece vem do estado
// do React, e cada tecla digitada atualiza esse estado.
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // field diz QUAL campo causou o erro (para marcar só ele); null = erro geral, vindo da API.
  const [error, setError] = useState<{ message: string; field: "email" | "password" | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Referências aos campos, para mandar o cursor ao campo com problema.
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  useAutoFocus(emailRef);

  // Um campo só aparece como inválido se o erro é dele ou se é um erro geral.
  const invalid = (field: "email" | "password") => error !== null && (error.field === null || error.field === field);

  // Validação própria, em português. O formulário usa noValidate para desligar os balões do
  // navegador (cujo idioma depende do navegador, não da página) e as mensagens passam a ser
  // sempre estas, no mesmo alerta de qualquer outro erro. Devolve o erro, ou null se está ok.
  // Os atributos required nos campos ficam de propósito: com noValidate o navegador não
  // bloqueia mais o envio, mas leitores de tela ainda anunciam "obrigatório".
  function validate(): { message: string; field: "email" | "password" } | null {
    if (!email.trim()) return { message: "Informe seu e-mail.", field: "email" };
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return { message: "Esse e-mail parece incompleto. Confira se tem @ e o domínio, como em nome@exemplo.com.", field: "email" };
    }
    if (!password) return { message: "Informe sua senha.", field: "password" };
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Sem isso o navegador recarregaria a página ao enviar o formulário.
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      (problem.field === "email" ? emailRef : passwordRef).current?.focus();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (e) {
      // apiFetch sempre lança ApiError, cuja mensagem já vem em português.
      setError({ message: e instanceof Error ? e.message : "Erro inesperado. Tente novamente.", field: null });
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Entrar" band="Acesso">
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="login-email">E-mail</label>
          {/* O cursor já espera aqui em tela larga (useAutoFocus). */}
          <input
            id="login-email"
            ref={emailRef}
            type="email"
            autoComplete="email"
            required
            aria-invalid={invalid("email") ? true : undefined}
            aria-describedby={invalid("email") ? "login-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Senha</label>
          <PasswordField
            id="login-password"
            ref={passwordRef}
            autoComplete="current-password"
            required
            aria-invalid={invalid("password") ? true : undefined}
            aria-describedby={invalid("password") ? "login-error" : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Entrando…" : "Entrar"}
        </button>
        {/* O alerta vem DEPOIS do botão: ao aparecer, campos e botão não se mexem.
            role="alert" faz leitores de tela anunciarem a mensagem assim que ela surge. */}
        {error && (
          <p id="login-error" role="alert" className="alert">
            {error.message}
          </p>
        )}
        {/* Quem usa leitor de tela não vê o botão mudar para "Entrando…"; este aviso é lido. */}
        <p role="status" className="sr-only">
          {submitting ? "Entrando, aguarde." : ""}
        </p>
      </form>
      <p className="auth__switch">
        Ainda não tem conta? <Link to="/register">Criar conta</Link>
      </p>
      <p className="auth__hint">Esqueceu a senha? A recuperação por e-mail ainda não existe.</p>
    </AuthLayout>
  );
}
