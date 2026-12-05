import type { Refueling } from "./api/types";

/**
 * Ordem "mais recente primeiro": data decrescente e, no mesmo dia, o de maior km. Usada pela
 * tabela (para ordenar) e pelo painel (para achar o último abastecimento), assim as duas
 * telas nunca discordam sobre qual é o mais recente.
 */
export function compareMostRecentFirst(a: Refueling, b: Refueling): number {
  return b.date.localeCompare(a.date) || b.odometerKm - a.odometerKm;
}
