// Structured pedagogical plan (prototype). Suggestions are only proposals: an instructor must validate each one.
import type { Content, LicenseCategory } from "@/domain/types";

export type PlanStatus = "sugerido" | "validado" | "concluido";
export interface PlanItem { id: string; studentId: string; competencyId: string; objective: string; contentIds: string[]; status: PlanStatus; createdBy: "sugestao" | "instrutor"; validatedBy?: string; updatedAt: string; }

/** Demo mapping between competencies and study contents. Illustrative only, not an official programme. */
export const COMPETENCY_CONTENTS: Record<string, string[]> = {
  c1: ["m-b", "m-a", "m-c"], c2: ["m-b-ex", "v-a1"], c3: ["v-b3", "m-b"], c4: ["v-b1"], c5: ["v-b2", "m-b-ex"], c6: ["v-b3", "v-c1"],
};
const OBJECTIVE: Record<string, string> = {
  c1: "Ajustar banco, espelhos e posição antes de iniciar a marcha",
  c2: "Controlar embraiagem e direção em manobras a baixa velocidade",
  c3: "Manter posição na via e velocidade adequada em meio urbano",
  c4: "Escolher a via e sinalizar corretamente em rotundas",
  c5: "Executar estacionamento com observação e sem correções excessivas",
  c6: "Antecipar riscos e manter distância de segurança",
};
export const THRESHOLD = 3;

export function contentsFor(competencyId: string, category: LicenseCategory, contents: Content[]): string[] {
  const ok = new Set(contents.filter((c) => c.status !== "rascunho" && c.category === category).map((c) => c.id));
  return (COMPETENCY_CONTENTS[competencyId] ?? []).filter((id) => ok.has(id));
}

/** Suggests items for competencies scored below THRESHOLD (or never scored), skipping those already open in the plan. */
export function suggestPlan(studentId: string, category: LicenseCategory, scores: Record<string, number>, competencyIds: string[], contents: Content[], existing: PlanItem[], at: string): PlanItem[] {
  const open = new Set(existing.filter((p) => p.studentId === studentId && p.status !== "concluido").map((p) => p.competencyId));
  return competencyIds.filter((c) => (scores[c] ?? 0) < THRESHOLD && !open.has(c)).map((c, i) => ({
    id: `p-${studentId}-${c}-${existing.length + i + 1}`, studentId, competencyId: c, objective: OBJECTIVE[c] ?? "Objetivo a definir pelo instrutor",
    contentIds: contentsFor(c, category, contents), status: "sugerido" as const, createdBy: "sugestao" as const, updatedAt: at,
  }));
}

export function validateObjective(text: string): string | undefined {
  const t = text.trim();
  if (t.length < 5) return "Descreva o objetivo (mínimo 5 caracteres).";
  if (t.length > 160) return "Máximo 160 caracteres.";
  return undefined;
}

export type PlanAction = "validar" | "concluir" | "reabrir";
export function transitionPlan(item: PlanItem, action: PlanAction, instructorId: string, at: string): PlanItem {
  const next: Record<PlanAction, [PlanStatus[], PlanStatus]> = { validar: [["sugerido"], "validado"], concluir: [["validado"], "concluido"], reabrir: [["concluido"], "validado"] };
  const [from, to] = next[action];
  if (!from.includes(item.status)) throw new Error(`Transição inválida: ${item.status} → ${action}`);
  return action === "validar" ? { ...item, status: to, validatedBy: instructorId, updatedAt: at } : { ...item, status: to, updatedAt: at };
}

/** Students only see items an instructor validated. */
export const visibleToStudent = (items: PlanItem[], studentId: string) => items.filter((p) => p.studentId === studentId && p.status !== "sugerido");
