import { useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../api/client";
import type { Vehicle, VehicleInput } from "../api/types";

// Cadastro do carro (mostrado quando o usuário ainda não tem nenhum). A capacidade do tanque
// não é enfeite: o backend a usa para recusar litros impossíveis (erro de digitação).
export default function VehiclePage({ onSaved }: { onSaved: (vehicle: Vehicle) => void }) {
  const [name, setName] = useState("");
  const [plate, setPlate] = useState("");
  const [year, setYear] = useState("");
  const [tank, setTank] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    // Placa e ano são opcionais: campo vazio vira null em vez de "" ou 0.
    const body: VehicleInput = {
      name: name.trim(),
      plate: plate.trim() === "" ? null : plate.trim().toUpperCase(),
      year: year === "" ? null : Number(year),
      tankCapacityLiters: Number(tank),
    };
    try {
      const created = await apiFetch<Vehicle>("/api/vehicles", { method: "POST", body: JSON.stringify(body) });
      onSaved(created);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
      setSubmitting(false);
    }
  }

  const invalid = error ? true : undefined;
  const describedBy = error ? "vehicle-error" : undefined;

  return (
    <main className="page page--narrow">
      <section className="panel">
        <h1 className="page__title">Cadastre seu carro</h1>
        <p className="panel__lead">Para começar a registrar abastecimentos, conte-nos qual é o seu carro.</p>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field field--wide">
            <label htmlFor="vehicle-name">Nome do carro</label>
            <input id="vehicle-name" type="text" required maxLength={100} value={name}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="vehicle-plate">Placa (opcional)</label>
            <input id="vehicle-plate" type="text" maxLength={10} value={plate}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setPlate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="vehicle-year">Ano (opcional)</label>
            <input id="vehicle-year" type="number" min="1900" max="2100" step="1" value={year}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setYear(e.target.value)} />
          </div>
          <div className="field field--wide">
            <label htmlFor="vehicle-tank">Capacidade do tanque (litros)</label>
            <input id="vehicle-tank" type="number" inputMode="decimal" min="0" step="any" required value={tank}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setTank(e.target.value)} />
            <p className="field__hint">Usada para avisar quando os litros digitados passam do tamanho do tanque.</p>
          </div>
          {error && (
            <p id="vehicle-error" role="alert" className="alert">{error}</p>
          )}
          <div className="field--wide">
            <button type="submit" className="button" disabled={submitting}>
              {submitting ? "Salvando…" : "Salvar carro"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
