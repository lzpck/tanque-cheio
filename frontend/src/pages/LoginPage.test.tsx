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
});
