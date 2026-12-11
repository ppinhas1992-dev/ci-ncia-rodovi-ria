import { describe, expect, it } from "vitest";
import { buildSession, scoreOf, wrongIds, type QuizResult } from "@/services/quiz";
import { quizQuestions } from "@/data/mock";
const r = (at: string, answers: [string, boolean][]): QuizResult => ({ id: at, at, category: "todas", mode: "treino", answers: answers.map(([questionId, correct]) => ({ questionId, pick: 0, correct })) });
describe("Treino de código", () => {
  it("filtra por categoria", () => { expect(buildSession(quizQuestions, "A", "treino", []).every((q) => q.category === "A")).toBe(true); });
  it("revê só as perguntas cuja última resposta foi errada", () => {
    const h = [r("2026-01-01", [["q1", false], ["q2", false]]), r("2026-01-02", [["q1", true]])];
    expect([...wrongIds(h)]).toEqual(["q2"]);
    expect(buildSession(quizQuestions, "todas", "erradas", h).map((q) => q.id)).toEqual(["q2"]);
  });
  it("sem erros anteriores a revisão fica vazia", () => { expect(buildSession(quizQuestions, "todas", "erradas", [])).toEqual([]); });
  it("conta respostas certas", () => { expect(scoreOf(r("x", [["q1", true], ["q2", false]]).answers)).toEqual({ right: 1, total: 2 }); });
});
