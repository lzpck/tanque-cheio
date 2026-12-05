import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { Vehicle } from "../api/types";
import DashboardPage from "./DashboardPage";
import VehiclePage from "./VehiclePage";

// Página inicial: só decide QUAL tela mostrar. Sem carro cadastrado, o cadastro do carro;
// com carro, o painel. (Hoje o app trabalha com um carro por usuário: usamos o primeiro.)
export default function HomePage() {
  // undefined = ainda carregando; null = carregou e não há carro.
  const [vehicle, setVehicle] = useState<Vehicle | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<Vehicle[]>("/api/vehicles")
      .then((list) => {
        if (!cancelled) setVehicle(list[0] ?? null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Erro inesperado.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <main className="page page--narrow">
        <p role="alert" className="alert">{error}</p>
      </main>
    );
  }
  if (vehicle === undefined) {
    return (
      <main className="page page--narrow">
        <p className="loading" role="status">Carregando…</p>
      </main>
    );
  }
  if (vehicle === null) {
    return <VehiclePage onSaved={setVehicle} />;
  }
  return <DashboardPage vehicle={vehicle} />;
}
