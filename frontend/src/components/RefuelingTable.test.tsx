import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Refueling } from "../api/types";
import RefuelingTable from "./RefuelingTable";

const refueling: Refueling = {
  id: 5, date: "2026-03-10", odometerKm: 10000, liters: 40, totalPrice: 240,
  fuelType: "ETHANOL", station: null, fullTank: true, pricePerLiter: 6,
};

describe("RefuelingTable", () => {
  it("showsLitersWithThreeDecimals", () => {
    // A spec do abastecimento guarda litros com 3 casas (NUMERIC(8,3)): a bomba mostra 3.
    render(<RefuelingTable refuelings={[{ ...refueling, liters: 38.456 }, { ...refueling, id: 6, liters: 40 }]}
      onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText("38,456")).toBeInTheDocument();
    expect(screen.getByText("40,000")).toBeInTheDocument();
  });

  it("asksForConfirmationBeforeDeleting", async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(<RefuelingTable refuelings={[refueling]} onEdit={vi.fn()} onDelete={onDelete} />);
    const user = userEvent.setup();

    // O primeiro clique só pede confirmação: nada é apagado ainda.
    await user.click(screen.getByRole("button", { name: "Excluir abastecimento de 10/03/2026" }));
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(refueling));
  });

  it("cancelsDeletion", async () => {
    const onDelete = vi.fn();
    render(<RefuelingTable refuelings={[refueling]} onEdit={vi.fn()} onDelete={onDelete} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Excluir abastecimento de 10/03/2026" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Excluir abastecimento de 10/03/2026" })).toBeInTheDocument();
  });

  // Cria N abastecimentos, um por dia, para testar ordem e limite de linhas.
  function many(count: number): Refueling[] {
    return Array.from({ length: count }, (_, i) => ({
      ...refueling,
      id: i + 1,
      date: `2026-03-${String(i + 1).padStart(2, "0")}`,
      odometerKm: 1000 * (i + 1),
    }));
  }

  it("sortsFromMostRecentAndShowsOnlyTheLatestTenUntilAskedForAll", async () => {
    // A lista chega EMBARALHADA de propósito: a ordem não pode depender da API.
    const shuffled = many(12).reverse().sort((a, b) => (a.id % 3) - (b.id % 3));
    render(<RefuelingTable refuelings={shuffled} onEdit={vi.fn()} onDelete={vi.fn()} />);
    const user = userEvent.setup();

    // 12 abastecimentos, mas só os 10 mais recentes (de 12/03 a 03/03) aparecem.
    const dates = () => screen.getAllByRole("cell", { name: /^\d{2}\/03\/2026/ }).map((cell) => cell.textContent);
    expect(dates()).toHaveLength(10);
    expect(dates()[0]).toBe("12/03/2026");
    expect(dates()[9]).toBe("03/03/2026");

    await user.click(screen.getByRole("button", { name: "Ver todos os 12 abastecimentos" }));
    expect(dates()).toHaveLength(12);
    expect(dates()[11]).toBe("01/03/2026");

    await user.click(screen.getByRole("button", { name: "Mostrar só os 10 mais recentes" }));
    expect(dates()).toHaveLength(10);
  });

  it("hidesTheShowAllButtonWhenThereAreTenOrFewer", () => {
    render(<RefuelingTable refuelings={many(10)} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /Ver todos/ })).not.toBeInTheDocument();
  });

  it("marksPartialFillsAndOutOfRangeCyclesWithText", () => {
    const partial = { ...refueling, id: 1, date: "2026-03-01", fullTank: false };
    const flagged = { ...refueling, id: 2, date: "2026-03-10", fullTank: true };
    const normal = { ...refueling, id: 3, date: "2026-03-20", fullTank: true };
    render(
      <RefuelingTable refuelings={[partial, flagged, normal]} outOfRangeDates={new Set(["2026-03-10"])}
        onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    // As marcas são texto, ligadas à linha certa; a linha normal não ganha nenhuma.
    expect(screen.getByText("parcial").closest("tr")).toHaveTextContent("01/03/2026");
    expect(screen.getByText("fora da faixa").closest("tr")).toHaveTextContent("10/03/2026");
    expect(screen.getAllByText(/parcial|fora da faixa/)).toHaveLength(2);
  });
});
