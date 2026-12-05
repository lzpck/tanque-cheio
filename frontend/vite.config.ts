// "vitest/config" é o mesmo defineConfig do Vite, mas já entende a seção "test".
// Assim um único arquivo configura o servidor de desenvolvimento, o build e os testes.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom simula um navegador (document, window, localStorage) dentro do Node,
    // para os testes poderem "abrir" as telas sem precisar de um navegador de verdade.
    environment: "jsdom",
    // globals: true deixa describe/it/expect disponíveis sem import e permite que o
    // Testing Library limpe a tela sozinho entre um teste e outro.
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
  },
});
