import { useState } from "react";
import type { Refueling } from "../api/types";
import { formatDate, formatMoney, formatNumber, fuelLabel } from "../format";

interface RefuelingTableProps {
  refuelings: Refueling[];
  onEdit: (refueling: Refueling) => void;
  /** Apaga na API. Se falhar, lança erro; a tela pai mostra a mensagem. */
  onDelete: (refueling: Refueling) => Promise<void>;
}

// Tabela com editar e excluir. Excluir não pode ser um clique só (apaga para sempre), mas
// também não usamos window.confirm: aquela caixa do navegador não é estilizável, não dá
// para testar direito e bloqueia a página. Em vez disso o clique em "Excluir" troca os
// botões da própria linha por "Confirmar exclusão" / "Cancelar" (um passo de confirmação).
export default function RefuelingTable({ refuelings, onEdit, onDelete }: RefuelingTableProps) {
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function confirmDelete(refueling: Refueling) {
    setDeletingId(refueling.id);
    try {
      await onDelete(refueling);
    } catch {
      // A mensagem de erro é exibida pela tela pai; aqui só voltamos ao estado normal.
    } finally {
      setDeletingId(null);
      setConfirmingId(null);
    }
  }

  if (refuelings.length === 0) {
    return <p>Nenhum abastecimento registrado ainda.</p>;
  }

  return (
    <table>
      <caption>Abastecimentos registrados</caption>
      <thead>
        <tr>
          <th scope="col">Data</th>
          <th scope="col">Km</th>
          <th scope="col">Litros</th>
          <th scope="col">Valor total</th>
          <th scope="col">Preço por litro</th>
          <th scope="col">Combustível</th>
          <th scope="col">Posto</th>
          <th scope="col">Tanque completo</th>
          <th scope="col">Ações</th>
        </tr>
      </thead>
      <tbody>
        {refuelings.map((r) => (
          <tr key={r.id}>
            <td>{formatDate(r.date)}</td>
            <td>{r.odometerKm}</td>
            <td>{formatNumber(r.liters, 2)}</td>
            <td>{formatMoney(r.totalPrice)}</td>
            <td>{formatMoney(r.pricePerLiter)}</td>
            <td>{fuelLabel(r.fuelType)}</td>
            <td>{r.station ?? "-"}</td>
            <td>{r.fullTank ? "Sim" : "Não"}</td>
            <td>
              {confirmingId === r.id ? (
                <>
                  <button type="button" disabled={deletingId === r.id} onClick={() => confirmDelete(r)}>
                    {deletingId === r.id ? "Excluindo…" : "Confirmar exclusão"}
                  </button>{" "}
                  <button type="button" disabled={deletingId === r.id} onClick={() => setConfirmingId(null)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  {/* O nome acessível inclui a data para leitores de tela distinguirem as linhas. */}
                  <button type="button" aria-label={`Editar abastecimento de ${formatDate(r.date)}`}
                    onClick={() => onEdit(r)}>
                    Editar
                  </button>{" "}
                  <button type="button" aria-label={`Excluir abastecimento de ${formatDate(r.date)}`}
                    onClick={() => setConfirmingId(r.id)}>
                    Excluir
                  </button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
