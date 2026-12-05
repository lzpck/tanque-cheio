// Tabela de rotas: qual componente aparece para cada endereço da barra do navegador.
// O <BrowserRouter> fica no main.tsx (e os testes usam um MemoryRouter), por isso aqui só
// ficam as rotas.
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";
import VehicleEditPage from "./pages/VehicleEditPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      {/* Tudo dentro deste grupo exige login. */}
      <Route element={<ProtectedRoute />}>
        {/* AppLayout desenha o menu e encaixa a tela escolhida no <Outlet />. */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/vehicle/edit" element={<VehicleEditPage />} />
        </Route>
      </Route>
      {/* Endereço desconhecido: volta ao início (que pede login, se preciso). */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
