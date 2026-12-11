import { describe, expect, it } from "vitest";
import * as mock from "@/data/mock";
import { suggestPlan, transitionPlan, validateObjective, visibleToStudent, contentsFor } from "@/services/plan";

const comps = mock.competencies.map((c) => c.id);
const at = "2026-12-11";
describe("plano pedagógico", () => {
  it("sugere só competências abaixo de 3 ou sem nota", () => {
    const s = suggestPlan("s1", "B", { c1: 4, c2: 2, c3: 3 }, comps, mock.contents, [], at);
    expect(s.map((p) => p.competencyId)).toEqual(["c2", "c4", "c5", "c6"]);
    expect(s.every((p) => p.status === "sugerido")).toBe(true);
  });
  it("não duplica competências com objetivo aberto", () => {
    const first = suggestPlan("s1", "B", {}, comps, mock.contents, [], at);
    expect(suggestPlan("s1", "B", {}, comps, mock.contents, first, at)).toHaveLength(0);
  });
  it("associa só conteúdos da categoria e não rascunhos", () => {
    expect(contentsFor("c1", "B", mock.contents)).toEqual(["m-b"]);
    expect(contentsFor("c1", "B", mock.contents.map((c) => (c.id === "m-b" ? { ...c, status: "rascunho" as const } : c)))).toEqual([]);
  });
  it("aluno só vê itens validados pelo instrutor", () => {
    const [a, b] = suggestPlan("s1", "B", {}, comps, mock.contents, [], at);
    const v = transitionPlan(a!, "validar", "i1", at);
    expect(v.validatedBy).toBe("i1");
    expect(visibleToStudent([v, b!], "s1").map((p) => p.id)).toEqual([v.id]);
  });
  it("rejeita transições inválidas e objetivos vazios", () => {
    const [a] = suggestPlan("s1", "B", {}, comps, mock.contents, [], at);
    expect(() => transitionPlan(a!, "concluir", "i1", at)).toThrow();
    expect(validateObjective("  ")).toBeDefined();
    expect(validateObjective("Rotundas com sinalização")).toBeUndefined();
  });
});
