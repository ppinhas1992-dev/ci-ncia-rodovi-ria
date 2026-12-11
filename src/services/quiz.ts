// Training sessions over the example question bank. Performance (answers) is kept apart from the questions:
// results store only question ids, picks and correctness, in this browser.
import { useEffect, useState } from "react";
import type { LicenseCategory, QuizQuestion } from "@/domain/types";

export interface QuizAnswer { questionId: string; pick: number; correct: boolean }
export interface QuizResult { id: string; at: string; category: LicenseCategory | "todas"; mode: "treino" | "erradas"; answers: QuizAnswer[] }
const KEY = "cr-demo-quiz-results";
const MAX_RESULTS = 20;

export function buildSession(bank: QuizQuestion[], category: LicenseCategory | "todas", mode: "treino" | "erradas", history: QuizResult[]): QuizQuestion[] {
  const pool = bank.filter((q) => category === "todas" || q.category === category);
  if (mode === "treino") return pool;
  const wrong = wrongIds(history);
  return pool.filter((q) => wrong.has(q.id));
}

/** Questions whose latest answer was wrong (a later right answer clears them). */
export function wrongIds(history: QuizResult[]): Set<string> {
  const last = new Map<string, boolean>();
  for (const r of [...history].sort((a, b) => a.at.localeCompare(b.at))) for (const a of r.answers) last.set(a.questionId, a.correct);
  return new Set([...last].filter(([, ok]) => !ok).map(([id]) => id));
}

export const scoreOf = (answers: QuizAnswer[]) => ({ right: answers.filter((a) => a.correct).length, total: answers.length });

function read(): QuizResult[] {
  try { const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? (v as QuizResult[]) : []; } catch { return []; }
}
export function useQuizResults() {
  const [list, setList] = useState<QuizResult[]>([]);
  useEffect(() => setList(read()), []);
  const save = (r: QuizResult) => { const next = [...read(), r].slice(-MAX_RESULTS); window.localStorage.setItem(KEY, JSON.stringify(next)); setList(next); };
  const clear = () => { window.localStorage.removeItem(KEY); setList([]); };
  return { list, save, clear };
}
