import { describe, expect, it } from "vitest";
import { filterSearch, oneOf, withParam } from "@/services/url-filters";
describe("Filtros no endereço", () => {
  it("ignora valores desconhecidos e usa o valor por omissão", () => {
    expect(oneOf("45", ["todos", "30", "90"], "todos")).toBe("todos");
    expect(oneOf(undefined, ["todas", "A"], "todas")).toBe("todas");
    expect(oneOf("A", ["todas", "A"], "todas")).toBe("A");
  });
  it("retira o parâmetro quando volta ao valor por omissão e mantém os outros", () => {
    expect(withParam({ periodo: "30", categoria: "B" }, "periodo", "todos", "todos")).toEqual({ categoria: "B" });
    expect(withParam({}, "escola", "e2", "todas")).toEqual({ escola: "e2" });
  });
  it("converte números do endereço em texto e ignora tipos inválidos", () => { expect(filterSearch.parse({ periodo: 30, escola: { x: 1 } })).toEqual({ periodo: "30", escola: undefined }); });
  it("aceita parâmetros em falta sem falhar", () => { expect(filterSearch.parse({})).toEqual({}); });
});
