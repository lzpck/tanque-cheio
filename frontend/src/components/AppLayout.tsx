import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// Moldura das telas logadas: um cabeçalho com a navegação e, abaixo, a tela da rota atual
// (<Outlet />). Fica aqui, e não em cada página, para o menu ser escrito uma vez só.
export default function AppLayout() {
  const { logout } = useAuth();
  return (
    <>
      {/* Faixa azul no topo, como a faixa da placa: só texto (a gota fica na placa de entrada). */}
      <header className="topbar">
        <nav className="topbar__nav" aria-label="Principal">
          <Link className="topbar__brand" to="/">Tanque Cheio</Link>
          <span className="topbar__links">
            <Link className="topbar__link" to="/settings">Configurações</Link>
            <button type="button" className="topbar__link" onClick={logout}>
              Sair
            </button>
          </span>
        </nav>
      </header>
      <Outlet />
    </>
  );
}
