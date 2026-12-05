// Porteiro das telas que exigem login. Funciona como rota "de layout": envolve outras
// rotas e decide se elas aparecem (<Outlet /> = "mostre aqui a rota filha").
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute() {
  const { token } = useAuth();

  // "replace" troca a entrada atual do histórico em vez de empilhar outra, para o botão
  // Voltar do navegador não levar o usuário de volta a uma tela que o expulsa de novo.
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
