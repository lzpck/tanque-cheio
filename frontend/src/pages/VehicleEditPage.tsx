import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client";
import type { Vehicle } from "../api/types";
import VehicleForm from "../components/VehicleForm";

// Tela de edição do carro (/vehicle/edit). Hoje cada usuário tem um carro só, então a rota não
// leva id: carregamos a lista e usamos o primeiro, a mesma regra da HomePage.
export default function VehicleEditPage() {
  const navigate = useNavigate();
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
  // Sem carro não há o que editar: a tela inicial mostra o cadastro.
  if (vehicle === null) {
    return <Navigate to="/" replace />;
  }
  return (
    <main className="page page--narrow">
      <section className="panel">
        <h1 className="page__title">Editar carro</h1>
        {/* Ao salvar, voltamos para "/". A HomePage é montada de novo e busca o carro no
            servidor, então o painel já aparece com os dados novos (sem estado compartilhado). */}
        <VehicleForm vehicle={vehicle} submitLabel="Salvar alterações" onSaved={() => navigate("/")} />
        <p><Link to="/">Cancelar</Link></p>
      </section>
    </main>
  );
}
