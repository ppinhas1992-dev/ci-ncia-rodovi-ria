// Aggregated pedagogical-quality indicators: documentation completeness only, never instructor rankings.
import type { Evaluation } from "@/domain/types";
export const MIN_SAMPLE = 5;
export interface QualityRow { key: string; n: number; withNotes: number; withPlan: number; withTemplate: number; avgOverall: number | null; small: boolean; }

export function qualityBy(evals: Evaluation[], keyOf: (e: Evaluation) => string): QualityRow[] {
  const g = new Map<string, Evaluation[]>();
  for (const e of evals) { const k = keyOf(e); g.set(k, [...(g.get(k) ?? []), e]); }
  return [...g.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, es]) => ({
    key, n: es.length,
    withNotes: es.filter((e) => e.notes.trim()).length, withPlan: es.filter((e) => e.nextPlan.trim()).length,
    withTemplate: es.filter((e) => e.templateId).length,
    avgOverall: es.length ? Math.round((es.reduce((t, e) => t + e.overall, 0) / es.length) * 10) / 10 : null,
    small: es.length < MIN_SAMPLE,
  }));
}
export const pct = (a: number, n: number) => (n ? `${Math.round((a / n) * 100)}%` : "sem dados");
export function qualityCsv(rows: QualityRow[], label: string): string {
  const head = `grupo;avaliacoes;com_observacoes;com_plano;com_modelo;media_global;amostra_pequena`;
  return [`# ${label} — dados fictícios de demonstração, sem dados pessoais`, head, ...rows.map((r) => [r.key, r.n, r.withNotes, r.withPlan, r.withTemplate, r.avgOverall ?? "", r.small ? "sim" : "nao"].join(";"))].join("\n");
}
