// Roda uma vez antes dos testes. Aqui ficam as preparações comuns a todos eles.
import "@testing-library/jest-dom/vitest"; // matchers como toBeDisabled(), toBeInTheDocument()
import { afterEach, beforeEach, vi } from "vitest";
import { clearStoredToken } from "../api/tokenStorage";

beforeEach(() => {
  // Cada teste começa sem token guardado, para um teste não contaminar o outro.
  localStorage.clear();
  clearStoredToken(); // zera também a cópia em memória do token
});

afterEach(() => {
  // Desfaz o fetch falso (vi.stubGlobal) para não vazar para o teste seguinte.
  vi.unstubAllGlobals();
});
