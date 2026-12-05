// Roda uma vez antes dos testes. Aqui ficam as preparações comuns a todos eles.
import "@testing-library/jest-dom/vitest"; // matchers como toBeDisabled(), toBeInTheDocument()
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  // Cada teste começa sem token guardado, para um teste não contaminar o outro.
  localStorage.clear();
});

afterEach(() => {
  // Desfaz o fetch falso (vi.stubGlobal) para não vazar para o teste seguinte.
  vi.unstubAllGlobals();
});
