import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../auth/AuthContext";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import RegisterPage from "./RegisterPage";

function renderRegister() {
  render(
    <MemoryRouter initialEntries={["/register"]}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>Página inicial</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nome"), "Ana");
  await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
  await user.type(screen.getByLabelText(/Senha/), "senha-forte-123");
  await user.click(screen.getByRole("button", { name: "Cadastrar" }));
}

describe("RegisterPage", () => {
  it("registersAndGoesHomeSignedIn", async () => {
    stubFetch(
      () => jsonResponse({ id: 1, name: "Ana", email: "ana@example.com" }, 201),
      () => jsonResponse({ token: "tk" }),
    );
    renderRegister();

    await fillAndSubmit();

    expect(await screen.findByText("Página inicial")).toBeInTheDocument();
    expect(localStorage.getItem("tanque-cheio.token")).toBe("tk");
  });

  it("showsErrorWhenEmailAlreadyExists", async () => {
    stubFetch(() => jsonResponse({ error: "E-mail já cadastrado." }, 409));
    renderRegister();

    await fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail já cadastrado.");
  });

  it("requiresPasswordOfEightCharactersWithMessageInPortuguese", async () => {
    renderRegister();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Nome"), "Ana");
    await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
    await user.type(screen.getByLabelText("Senha"), "curta");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("pelo menos 8 caracteres");
    expect(screen.getByLabelText("Senha")).toHaveFocus();
  });

  it("focusesNameFieldOnOpen", () => {
    renderRegister();
    expect(screen.getByLabelText("Nome")).toHaveFocus();
  });

  it("explainsMissingNameAndEmailInPortuguese", async () => {
    renderRegister();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe seu nome.");
    expect(screen.getByLabelText("Nome")).toHaveFocus();

    await user.type(screen.getByLabelText("Nome"), "Ana");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe seu e-mail.");
    expect(screen.getByLabelText("E-mail")).toHaveFocus();
    // Só o campo culpado é marcado como inválido.
    expect(screen.getByLabelText("Nome")).not.toHaveAttribute("aria-invalid");
  });

  it("sendsTrimmedNameAndEmailButPasswordUntouched", async () => {
    const fetchMock = stubFetch(
      () => jsonResponse({ id: 1, name: "Ana", email: "ana@example.com" }, 201),
      () => jsonResponse({ token: "tk" }),
    );
    renderRegister();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Nome"), " Ana ");
    await user.type(screen.getByLabelText("E-mail"), " ana@example.com ");
    await user.type(screen.getByLabelText(/Senha/), " senha longa ok ");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    await screen.findByText("Página inicial");

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toEqual({ name: "Ana", email: "ana@example.com", password: " senha longa ok " });
  });
});
