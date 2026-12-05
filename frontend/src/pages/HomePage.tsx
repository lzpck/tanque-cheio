import { useAuth } from "../auth/AuthContext";

// Página inicial provisória, só para provar que o login funciona. A Task 9 a substitui.
export default function HomePage() {
  const { logout } = useAuth();
  return (
    <main>
      <h1>Tanque Cheio</h1>
      <button type="button" onClick={logout}>
        Sair
      </button>
    </main>
  );
}
