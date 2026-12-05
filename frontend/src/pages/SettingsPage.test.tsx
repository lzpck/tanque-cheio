import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { jsonResponse, stubFetchByRoute } from "../test/fakeFetch";
import SettingsPage from "./SettingsPage";

describe("SettingsPage", () => {
  it("savesNewRange", async () => {
    const saved = { alertEnabled: true, minKmPerLiter: 8, maxKmPerLiter: 18 };
    const fetchMock = stubFetchByRoute({
      "GET /api/settings": { alertEnabled: true, minKmPerLiter: 5, maxKmPerLiter: 20 },
      "PUT /api/settings": () => jsonResponse(saved),
    });
    render(<SettingsPage />);

    // Os campos começam com o que o servidor já tinha guardado.
    const min = await screen.findByLabelText("Consumo mínimo (km/l)");
    const max = screen.getByLabelText("Consumo máximo (km/l)");
    expect(min).toHaveValue(5);
    expect(max).toHaveValue(20);

    const user = userEvent.setup();
    await user.clear(min);
    await user.type(min, "8");
    await user.clear(max);
    await user.type(max, "18");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Configurações salvas.");
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT");
    expect(JSON.parse(put![1]!.body as string)).toEqual(saved);
  });

  it("showsApiErrorWhenRangeIsInvalid", async () => {
    stubFetchByRoute({
      "GET /api/settings": { alertEnabled: true, minKmPerLiter: 5, maxKmPerLiter: 20 },
      "PUT /api/settings": () => jsonResponse({ error: "O consumo mínimo deve ser menor que o máximo" }, 400),
    });
    render(<SettingsPage />);

    await screen.findByLabelText("Consumo mínimo (km/l)");
    await userEvent.setup().click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("menor que o máximo");
  });
});
