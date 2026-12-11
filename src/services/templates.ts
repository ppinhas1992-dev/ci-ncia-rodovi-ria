// Configurable evaluation templates (prototype). Versions are immutable: editing publishes a new version,
// and each evaluation stores the template id+version it used, so historical scores never change meaning.
import type { LicenseCategory } from "@/domain/types";

export type Phase = "inicial" | "intermedia" | "pre-exame";
export const PHASES: { value: Phase; label: string }[] = [{ value: "inicial", label: "Fase inicial" }, { value: "intermedia", label: "Fase intermédia" }, { value: "pre-exame", label: "Pré-exame" }];
export interface EvalTemplate { id: string; version: number; name: string; category: LicenseCategory; phase: Phase; competencyIds: string[]; criteria: Record<string, string>; scale: string[]; createdAt: string; }

const SCALE = ["A desenvolver", "Com apoio frequente", "Em consolidação", "Quase autónomo", "Autónomo"];
const ALL = ["c1", "c2", "c3", "c4", "c5", "c6"];
const mk = (id: string, name: string, category: LicenseCategory, phase: Phase, competencyIds: string[]): EvalTemplate =>
  ({ id, version: 1, name, category, phase, competencyIds, criteria: {}, scale: SCALE, createdAt: "2026-01-01" });
export const DEFAULT_TEMPLATES: EvalTemplate[] = [
  mk("t-b-ini", "Categoria B · início (exemplo)", "B", "inicial", ["c1", "c2", "c3"]),
  mk("t-b-int", "Categoria B · intermédia (exemplo)", "B", "intermedia", ALL),
  mk("t-b-pre", "Categoria B · pré-exame (exemplo)", "B", "pre-exame", ALL),
  mk("t-a-int", "Categoria A · geral (exemplo)", "A", "intermedia", ["c1", "c2", "c4", "c6"]),
  mk("t-c-int", "Categoria C · geral (exemplo)", "C", "intermedia", ["c1", "c2", "c3", "c5", "c6"]),
];

export const latestVersions = (all: EvalTemplate[]) => {
  const m = new Map<string, EvalTemplate>();
  for (const t of all) if ((m.get(t.id)?.version ?? 0) < t.version) m.set(t.id, t);
  return [...m.values()];
};
export const findTemplate = (all: EvalTemplate[], id?: string, version?: number) => all.find((t) => t.id === id && t.version === version);
/** Latest template for category+phase; falls back to any phase of the category. */
export function templateFor(all: EvalTemplate[], category: LicenseCategory | undefined, phase: Phase) {
  const latest = latestVersions(all).filter((t) => t.category === category);
  return latest.find((t) => t.phase === phase) ?? latest[0];
}

export function validateTemplate(t: Pick<EvalTemplate, "name" | "competencyIds" | "scale">): Record<string, string> {
  const e: Record<string, string> = {};
  if (t.name.trim().length < 3) e["name"] = "Nome obrigatório (mínimo 3 caracteres).";
  if (t.competencyIds.length === 0) e["competencyIds"] = "Escolha pelo menos uma competência.";
  if (t.scale.length !== 5 || t.scale.some((s) => !s.trim())) e["scale"] = "A escala tem 5 níveis, todos com descrição.";
  return e;
}

/** Appends a new version; never mutates or removes earlier versions. */
export function publishVersion(all: EvalTemplate[], id: string, changes: Partial<Pick<EvalTemplate, "name" | "competencyIds" | "criteria" | "scale">>, at: string): EvalTemplate[] {
  const cur = latestVersions(all).find((t) => t.id === id);
  if (!cur) throw new Error("Modelo inexistente");
  return [...all, { ...cur, ...changes, version: cur.version + 1, createdAt: at }];
}
