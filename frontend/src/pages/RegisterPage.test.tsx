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
});
