import { useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../api/client";
import type { FuelType, Refueling, RefuelingInput } from "../api/types";
import { FUEL_TYPES, fuelLabel } from "../format";

interface RefuelingFormProps {
  vehicleId: number;
  /** Se vier, o formulário EDITA este abastecimento; se não vier, cria um novo. */
  refueling?: Refueling;
  /** Chamado depois que a API aceitou: a tela pai fecha o formulário e recarrega os dados. */
  onSaved: () => void;
  /** Só existe ao editar: no formulário de um abastecimento novo não há o que cancelar. */
  onCancel?: () => void;
}

// Data de hoje no formato "AAAA-MM-DD" que o <input type="date"> espera, usando o relógio
// LOCAL (toISOString usaria UTC e, à noite no Brasil, já mostraria o dia seguinte).
function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Formulário de abastecimento (criar e editar). Os campos numéricos ficam como TEXTO no
// estado: enquanto a pessoa digita "4" a caminho de "40,5", o valor ainda não é um número
// válido. Convertemos para número só na hora de enviar.
// Quem valida de verdade é o backend (limites, litros acima do tanque...). O front só
// mostra a mensagem que a API devolve, assim as regras ficam em UM lugar só.
export default function RefuelingForm({ vehicleId, refueling, onSaved, onCancel }: RefuelingFormProps) {
  const [date, setDate] = useState(refueling?.date ?? today());
  const [odometerKm, setOdometerKm] = useState(refueling ? String(refueling.odometerKm) : "");
  const [liters, setLiters] = useState(refueling ? String(refueling.liters) : "");
  const [totalPrice, setTotalPrice] = useState(refueling ? String(refueling.totalPrice) : "");
  const [fuelType, setFuelType] = useState<FuelType>(refueling?.fuelType ?? "GASOLINE");
  const [station, setStation] = useState(refueling?.station ?? "");
  // Começa marcado: o cálculo de consumo depende de tanques completos, e é o caso mais comum.
  const [fullTank, setFullTank] = useState(refueling?.fullTank ?? true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const body: RefuelingInput = {
      date,
      odometerKm: Number(odometerKm),
      liters: Number(liters),
      totalPrice: Number(totalPrice),
      fuelType,
      // Posto é opcional: campo vazio vira null (e não um texto vazio) no banco.
      station: station.trim() === "" ? null : station.trim(),
      fullTank,
    };

    try {
      // Editar usa PUT no abastecimento existente; criar usa POST na coleção.
      const path = `/api/vehicles/${vehicleId}/refuelings${refueling ? `/${refueling.id}` : ""}`;
      await apiFetch(path, { method: refueling ? "PUT" : "POST", body: JSON.stringify(body) });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
      setSubmitting(false);
    }
  }

  // A mesma mensagem de erro é ligada a todos os campos (a API devolve uma só, sem dizer
  // qual campo errou), do mesmo jeito que nas telas de login.
  const invalid = error ? true : undefined;
  const describedBy = error ? "refueling-error" : undefined;

  return (
    <form className="refuel-form" onSubmit={handleSubmit} aria-label={refueling ? "Editar abastecimento" : "Novo abastecimento"}>
      <div className="field">
        <label htmlFor="refueling-date">Data</label>
        <input id="refueling-date" type="date" required value={date} aria-invalid={invalid}
          aria-describedby={describedBy} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="refueling-odometer">Km do odômetro</label>
        <input id="refueling-odometer" type="number" inputMode="numeric" min="0" step="1" required
          value={odometerKm} aria-invalid={invalid} aria-describedby={describedBy}
          onChange={(e) => setOdometerKm(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="refueling-liters">Litros</label>
        <input id="refueling-liters" type="number" inputMode="decimal" min="0" step="any" required
          value={liters} aria-invalid={invalid} aria-describedby={describedBy}
          onChange={(e) => setLiters(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="refueling-total">Valor total (R$)</label>
        <input id="refueling-total" type="number" inputMode="decimal" min="0" step="any" required
          value={totalPrice} aria-invalid={invalid} aria-describedby={describedBy}
          onChange={(e) => setTotalPrice(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="refueling-fuel">Combustível</label>
        <select id="refueling-fuel" value={fuelType} aria-invalid={invalid} aria-describedby={describedBy}
          onChange={(e) => setFuelType(e.target.value as FuelType)}>
          {FUEL_TYPES.map((fuel) => (
            <option key={fuel} value={fuel}>{fuelLabel(fuel)}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="refueling-station">Posto (opcional)</label>
        <input id="refueling-station" type="text" maxLength={100} value={station}
          aria-invalid={invalid} aria-describedby={describedBy}
          onChange={(e) => setStation(e.target.value)} />
      </div>
      <div className="field field--check">
        <label htmlFor="refueling-full">
          <input id="refueling-full" type="checkbox" checked={fullTank}
            aria-describedby="refueling-full-hint"
            onChange={(e) => setFullTank(e.target.checked)} />
          Tanque completo
        </label>
        <p id="refueling-full-hint" className="field__hint">
          Marque quando encheu o tanque até o fim: é isso que permite calcular o consumo.
        </p>
      </div>
      <div className="refuel-form__actions">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Salvando…" : "Salvar"}
        </button>
        {onCancel && (
          <button type="button" className="button button--ghost" onClick={onCancel} disabled={submitting}>
            Cancelar
          </button>
        )}
      </div>
      {error && (
        <p id="refueling-error" role="alert" className="alert">{error}</p>
      )}
    </form>
  );
}
