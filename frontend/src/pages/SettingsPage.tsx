import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiFetch } from "../api/client";
import type { Settings } from "../api/types";

// Configuração do aviso de "consumo fora da faixa". Se ligado, o servidor marca como
// suspeito (outOfRange) todo km/l abaixo do mínimo ou acima do máximo escolhidos aqui.
export default function SettingsPage() {
  const [loaded, setLoaded] = useState(false);
  const [alertEnabled, setAlertEnabled] = useState(true);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Ao abrir a tela, busca o que já está salvo para preencher os campos.
  useEffect(() => {
    let cancelled = false; // evita mexer no estado se a tela já foi fechada
    apiFetch<Settings>("/api/settings")
      .then((s) => {
        if (cancelled) return;
        setAlertEnabled(s.alertEnabled);
        setMin(String(s.minKmPerLiter));
        setMax(String(s.maxKmPerLiter));
        setLoaded(true);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Erro inesperado.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSubmitting(true);
    const body: Settings = { alertEnabled, minKmPerLiter: Number(min), maxKmPerLiter: Number(max) };
    try {
      await apiFetch<Settings>("/api/settings", { method: "PUT", body: JSON.stringify(body) });
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  const invalid = error ? true : undefined;
  const describedBy = error ? "settings-error" : undefined;

  return (
    <main>
      <h1>Configurações</h1>
      {!loaded && !error && <p>Carregando…</p>}
      {error && !loaded && (
        <p role="alert" className="alert">{error}</p>
      )}
      {loaded && (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="settings-alert">
              <input id="settings-alert" type="checkbox" checked={alertEnabled}
                onChange={(e) => setAlertEnabled(e.target.checked)} />{" "}
              Avisar quando o consumo ficar fora da faixa
            </label>
          </div>
          <div className="field">
            <label htmlFor="settings-min">Consumo mínimo (km/l)</label>
            <input id="settings-min" type="number" inputMode="decimal" min="0" step="any" required value={min}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setMin(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="settings-max">Consumo máximo (km/l)</label>
            <input id="settings-max" type="number" inputMode="decimal" min="0" step="any" required value={max}
              aria-invalid={invalid} aria-describedby={describedBy} onChange={(e) => setMax(e.target.value)} />
          </div>
          {error && (
            <p id="settings-error" role="alert" className="alert">{error}</p>
          )}
          {/* role="status" anuncia a confirmação sem interromper (diferente do alert, de erro). */}
          {saved && <p role="status">Configurações salvas.</p>}
          <button type="submit" className="button" disabled={submitting}>
            {submitting ? "Salvando…" : "Salvar"}
          </button>
        </form>
      )}
    </main>
  );
}
