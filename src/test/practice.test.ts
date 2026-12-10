import { describe, expect, it } from "vitest";
import { canAnnotate, canValidate, transitionPractice } from "@/services/practice";
import type { PracticeRecord } from "@/domain/types";
const base: PracticeRecord = { lessonId: "a4", studentId: "s1", instructorId: "i1", source: "simulado", status: "em curso", step: 0, events: [] };
describe("Aula prática demonstrativa", () => {
  it("só permite observações depois de estacionar ou terminar", () => { expect(canAnnotate(base)).toBe(false); expect(canAnnotate(transitionPractice(base, "pausar"))).toBe(true); expect(canAnnotate(transitionPractice(base, "terminar"))).toBe(true); });
  it("pausa, retoma e termina sem reabrir o registo terminado", () => { const paused = transitionPractice(base, "pausar"); expect(paused.status).toBe("pausada"); expect(transitionPractice(paused, "retomar").status).toBe("em curso"); const ended = transitionPractice(paused, "terminar"); expect(ended.step).toBe(4); expect(transitionPractice(ended, "retomar")).toEqual(ended); });
  it("não valida automaticamente pelo percurso nem sem classificação humana completa", () => { const ended = transitionPractice(base, "terminar"); expect(canValidate(ended, {}, ["c1"])).toBe(false); expect(canValidate(base, { c1: 3 }, ["c1"])).toBe(false); expect(canValidate(ended, { c1: 3 }, ["c1"])).toBe(true); });
});
