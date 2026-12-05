import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// Moldura das telas logadas: um cabeçalho com a navegação e, abaixo, a tela da rota atual
// (<Outlet />). Fica aqui, e não em cada página, para o menu ser escrito uma vez só.
export default function AppLayout() {
  const { logout } = useAuth();
  return (
    <>
      <header>
        <nav aria-label="Principal">
          <Link to="/">Tanque Cheio</Link> <Link to="/settings">Configurações</Link>{" "}
          <button type="button" onClick={logout}>
            Sair
          </button>
        </nav>
      </header>
      <Outlet />
    </>
  );
}
