import { useMemo, useState } from "react";
import type { Refueling } from "../api/types";
import { formatDate, formatMoney, formatNumber, fuelLabel } from "../format";
import { compareMostRecentFirst } from "../refuelingOrder";

interface RefuelingTableProps {
  refuelings: Refueling[];
  /** Datas dos ciclos fora da faixa configurada (a data é a do abastecimento que fechou o ciclo). */
  outOfRangeDates?: ReadonlySet<string>;
  onEdit: (refueling: Refueling) => void;
  /** Apaga na API. Se falhar, lança erro; a tela pai mostra a mensagem. */
  onDelete: (refueling: Refueling) => Promise<void>;
}

// Quantas linhas aparecem de início: o que se consulta no dia a dia são os últimos
// abastecimentos; o histórico inteiro fica a um clique ("Ver todos").
const INITIAL_ROWS = 10;

// Tabela com editar e excluir. Excluir não pode ser um clique só (apaga para sempre), mas
// também não usamos window.confirm: aquela caixa do navegador não é estilizável, não dá
// para testar direito e bloqueia a página. Em vez disso o clique em "Excluir" troca os
// botões da própria linha por "Confirmar exclusão" / "Cancelar" (um passo de confirmação).
export default function RefuelingTable({ refuelings, outOfRangeDates, onEdit, onDelete }: RefuelingTableProps) {
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Ordem explícita (mais recente primeiro; no mesmo dia, o de maior km): a tela não depende
  // da ordem em que a API por acaso devolve a lista.
  const sorted = useMemo(
    () => [...refuelings].sort(compareMostRecentFirst),
    [refuelings],
  );
  const visible = showAll ? sorted : sorted.slice(0, INITIAL_ROWS);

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
    return (
      <p className="empty">
        Nenhum abastecimento registrado ainda. Preencha o painel "Novo abastecimento" acima com
        data, km, litros e valor para lançar o primeiro.
      </p>
    );
  }

  // Os papéis (role) repetidos nos elementos da tabela são de propósito: no celular o CSS
  // troca o display da tabela para empilhar as colunas, e sem eles o navegador deixaria de
  // anunciá-la como tabela.
  return (
    <>
      {/* Em tela estreita a tabela rola para os lados dentro desta caixa; tabIndex deixa o
          teclado rolar também, e o nome acessível diz o que é a região. */}
      <div className="table-wrap" role="region" aria-label="Tabela de abastecimentos" tabIndex={0}>
        <table className="data-table" role="table">
          <caption className="sr-only">Abastecimentos registrados, do mais recente para o mais antigo</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">Data</th>
              <th role="columnheader" scope="col" className="num">Km</th>
              <th role="columnheader" scope="col" className="num">Litros</th>
              <th role="columnheader" scope="col" className="num">Valor total</th>
              <th role="columnheader" scope="col" className="num">Preço por litro</th>
              <th role="columnheader" scope="col">Combustível</th>
              <th role="columnheader" scope="col">Posto</th>
              <th role="columnheader" scope="col" className="num">Ações</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {visible.map((r) => (
              <tr key={r.id} role="row" className={confirmingId === r.id ? "is-confirming" : undefined}>
                <td role="cell" data-label="Data">
                  {formatDate(r.date)}
                  {/* Só a exceção ganha marca: antes uma coluna inteira dizia "Sim" quase sempre.
                      A marca é TEXTO (não depende de cor) e vale também para leitor de tela. */}
                  {!r.fullTank && <>{" "}<span className="tag">parcial</span></>}
                  {r.fullTank && outOfRangeDates?.has(r.date) && <>{" "}<span className="tag tag--warn">fora da faixa</span></>}
                </td>
                <td role="cell" className="num" data-label="Km">{r.odometerKm}</td>
                <td role="cell" className="num" data-label="Litros">{formatNumber(r.liters, 2)}</td>
                <td role="cell" className="num" data-label="Valor total">{formatMoney(r.totalPrice)}</td>
                <td role="cell" className="num" data-label="Preço por litro">{formatMoney(r.pricePerLiter)}</td>
                <td role="cell" data-label="Combustível">{fuelLabel(r.fuelType)}</td>
                <td role="cell" data-label="Posto">{r.station ?? "-"}</td>
                <td role="cell" className="cell-actions">
                  <div className="actions">
                    {confirmingId === r.id ? (
                      <>
                        <button type="button" className="button button--compact button--danger"
                          disabled={deletingId === r.id} onClick={() => confirmDelete(r)}>
                          {deletingId === r.id ? "Excluindo…" : "Confirmar exclusão"}
                        </button>
                        <button type="button" className="button button--compact button--ghost"
                          disabled={deletingId === r.id} onClick={() => setConfirmingId(null)}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        {/* O nome acessível inclui a data para leitores de tela distinguirem as linhas. */}
                        <button type="button" className="link-button"
                          aria-label={`Editar abastecimento de ${formatDate(r.date)}`} onClick={() => onEdit(r)}>
                          Editar
                        </button>
                        <button type="button" className="link-button"
                          aria-label={`Excluir abastecimento de ${formatDate(r.date)}`}
                          onClick={() => setConfirmingId(r.id)}>
                          Excluir
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > INITIAL_ROWS && (
        <p className="table-more">
          <button type="button" className="link-button" onClick={() => setShowAll((v) => !v)}>
            {showAll ? `Mostrar só os ${INITIAL_ROWS} mais recentes` : `Ver todos os ${sorted.length} abastecimentos`}
          </button>
        </p>
      )}
    </>
  );
}
