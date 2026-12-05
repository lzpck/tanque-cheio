// Ponto de entrada: o index.html carrega este arquivo, que "pendura" o React na <div id="root">.
// As caixas se encaixam assim: roteador (controla o endereço) > AuthProvider (sessão) > App.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/global.css";
import { AuthProvider } from "./auth/AuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
