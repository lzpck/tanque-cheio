import { describe, expect, it } from "vitest";
import { plural } from "./format";

describe("plural", () => {
  it("usesSingularOnlyForOne", () => {
    // 1 é singular; 0 e qualquer outro número são plural ("0 ciclos", como se fala).
    expect(plural(1, "ciclo", "ciclos")).toBe("1 ciclo");
    expect(plural(0, "ciclo", "ciclos")).toBe("0 ciclos");
    expect(plural(5, "mês", "meses")).toBe("5 meses");
  });
});
