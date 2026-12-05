// Funções que só transformam valores em texto para a tela (formato brasileiro).
// Ficam separadas das telas para o mesmo formato valer em todo lugar.
import type { FuelType } from "./api/types";

const decimal = (digits: number) =>
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Número com casas fixas e vírgula decimal: 12 -> "12,00". null vira "-". */
export function formatNumber(value: number | null, digits = 2): string {
  return value === null ? "-" : decimal(digits).format(value);
}

/** Valor em reais: 250 -> "R$ 250,00". */
export function formatMoney(value: number): string {
  return money.format(value);
}

/**
 * "2026-03-10" -> "10/03/2026". Quebramos o texto em vez de usar `new Date(...)`: o Date
 * interpretaria "2026-03-10" como meia-noite UTC e, no fuso do Brasil, mostraria dia 09.
 */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

/** "2026-03" -> "03/2026". */
export function formatMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-");
  return `${month}/${year}`;
}

// O backend usa nomes em inglês (GASOLINE...); quem lê a tela é brasileiro.
const FUEL_LABELS: Record<FuelType, string> = {
  GASOLINE: "Gasolina",
  ETHANOL: "Etanol",
  DIESEL: "Diesel",
  CNG: "GNV",
};

export function fuelLabel(fuel: FuelType): string {
  return FUEL_LABELS[fuel];
}

export const FUEL_TYPES = Object.keys(FUEL_LABELS) as FuelType[];
