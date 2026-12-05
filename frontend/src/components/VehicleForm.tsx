import { useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../api/client";
import type { Vehicle, VehicleInput } from "../api/types";

// Formulário do carro, usado em DOIS lugares: no cadastro (sem carro) e na edição (com carro).
// Ter um formulário só significa que uma regra de campo (ex.: limite do nome) muda num lugar
// só, em vez de ficar copiada e esquecer uma das cópias. Alternativa descartada: duas telas
// com formulários separados (mais simples no início, mas as duas divergem com o tempo).
//
// A capacidade do tanque não é enfeite: o backend a usa para recusar litros impossíveis
// (erro de digitação) ao salvar um abastecimento.
interface VehicleFormProps {
  /** Carro a editar. Sem ele, o formulário começa vazio e cria um carro novo. */
  vehicle?: Vehicle;
  /** Texto do botão de salvar ("Salvar carro", "Salvar alterações"...). */
  submitLabel: string;
  /** Chamado com o carro devolvido pela API depois de salvar com sucesso. */
  onSaved: (vehicle: Vehicle) => void;
}

export default function VehicleForm({ vehicle, submitLabel, onSaved }: VehicleFormProps) {
  // Os campos de texto guardam sempre string (é o que <input> entrega); null vira "".
  const [name, setName] = useState(vehicle?.name ?? "");
  const [plate, setPlate] = useState(vehicle?.plate ?? "");
  const [year, setYear] = useState(vehicle?.year != null ? String(vehicle.year) : "");
  const [tank, setTank] = useState(vehicle ? String(vehicle.tankCapacityLiters) : "");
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
      // Criar = POST em /api/vehicles; editar = PUT em /api/vehicles/{id} (substitui os dados).
      const saved = vehicle
        ? await apiFetch<Vehicle>(`/api/vehicles/${vehicle.id}`, { method: "PUT", body: JSON.stringify(body) })
        : await apiFetch<Vehicle>("/api/vehicles", { method: "POST", body: JSON.stringify(body) });
      onSaved(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
      setSubmitting(false);
    }
  }

  const invalid = error ? true : undefined;
  const describedBy = error ? "vehicle-error" : undefined;

  return (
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
          {submitting ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
