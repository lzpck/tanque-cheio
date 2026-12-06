import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../auth/AuthContext";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import LoginPage from "./LoginPage";

// Monta a tela de login dentro das mesmas "caixas" do app (rotas + sessão). Uma segunda
// rota "/" mostra um texto, para o teste poder afirmar que a navegação aconteceu.
function renderLogin() {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Página inicial</p>} />
          <Route path="/register" element={<p>Tela de cadastro</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
  await user.type(screen.getByLabelText("Senha"), "senha-errada");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
  return user;
}

describe("LoginPage", () => {
  it("showsErrorOnWrongPassword", async () => {
    stubFetch(() => jsonResponse({ error: "E-mail ou senha incorretos." }, 401));
    renderLogin();

    await fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
    expect(screen.queryByText("Página inicial")).not.toBeInTheDocument();
  });

  it("redirectsToHomeAfterLogin", async () => {
    stubFetch(() => jsonResponse({ token: "abc" }));
    renderLogin();

    await fillAndSubmit();

    expect(await screen.findByText("Página inicial")).toBeInTheDocument();
    expect(localStorage.getItem("tanque-cheio.token")).toBe("abc");
  });

  it("disablesButtonWhileSubmitting", async () => {
    let finish!: (r: Response) => void;
    stubFetch(() => new Promise<Response>((resolve) => (finish = resolve)));
    renderLogin();

    await fillAndSubmit();

    // Enquanto envia, o botão fica desabilitado e o rótulo muda para "Entrando…".
    expect(screen.getByRole("button", { name: "Entrando…" })).toBeDisabled();
    finish(jsonResponse({ token: "abc" }));
    expect(await screen.findByText("Página inicial")).toBeInTheDocument();
  });

  it("linksToRegisterPage", async () => {
    renderLogin();
    await userEvent.setup().click(screen.getByRole("link", { name: "Criar conta" }));
    await waitFor(() => expect(screen.getByText("Tela de cadastro")).toBeInTheDocument());
  });

  it("focusesEmailFieldOnOpen", () => {
    renderLogin();
    // Quem abre a tela quer entrar: o cursor já espera no campo de e-mail.
    expect(screen.getByLabelText("E-mail")).toHaveFocus();
  });

  it("explainsMissingFieldsInPortugueseWithoutCallingApi", async () => {
    let called = false;
    stubFetch(() => {
      called = true;
      return jsonResponse({});
    });
    renderLogin();
    const user = userEvent.setup();

    // Vazio: pede o e-mail e leva o cursor até ele.
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe seu e-mail.");
    expect(screen.getByLabelText("E-mail")).toHaveFocus();

    // E-mail sem domínio: mensagem própria, não o balão do navegador.
    await user.type(screen.getByLabelText("E-mail"), "ana@");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("parece incompleto");

    // E-mail ok, senha vazia: pede a senha.
    await user.type(screen.getByLabelText("E-mail"), "example.com");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe sua senha.");
    expect(screen.getByLabelText("Senha")).toHaveFocus();

    expect(called).toBe(false);
  });

  it("togglesPasswordVisibility", async () => {
    renderLogin();
    const user = userEvent.setup();
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
  });

  it("sendsTrimmedEmailButPasswordUntouched", async () => {
    const fetchMock = stubFetch(() => jsonResponse({ token: "abc" }));
    renderLogin();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("E-mail"), "  ana@example.com  ");
    // A senha pode ter espaços de propósito: nunca pode ser aparada.
    await user.type(screen.getByLabelText("Senha"), "  segredo com espaços  ");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByText("Página inicial");

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toEqual({ email: "ana@example.com", password: "  segredo com espaços  " });
  });

  it("marksOnlyTheGuiltyFieldAsInvalid", async () => {
    renderLogin();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    await screen.findByRole("alert");

    // O erro é da senha vazia: o e-mail, que está certo, não pode aparecer como inválido.
    expect(screen.getByLabelText("Senha")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("E-mail")).not.toHaveAttribute("aria-invalid");
  });

  it("hasPageLandmarksAndBrandLogoOnce", () => {
    renderLogin();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: /exemplo/i })).toBeInTheDocument();
    // O nome do produto é dito só pela logo (imagem com alt); nenhum texto o repete na tela.
    expect(screen.queryByText("Tanque Cheio")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Tanque Cheio" })).toBeInTheDocument();
  });
});
