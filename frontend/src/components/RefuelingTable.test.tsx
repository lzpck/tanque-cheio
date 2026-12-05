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
});
