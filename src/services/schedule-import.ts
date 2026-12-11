// Schedule/lesson import-export contract for a FUTURE school-management (AGE) integration.
// No API is assumed: input is a neutral CSV/record format with synthetic data. Nothing is applied without human confirmation.
import type { Lesson } from "@/domain/types";

export interface ImportRow { externalId: string; studentId: string; instructorId: string; start: string; durationMin: number; topic: string; }
export type IssueCode = "campo_em_falta" | "data_invalida" | "duracao_invalida" | "aluno_desconhecido" | "instrutor_desconhecido" | "outra_escola" | "duplicado_ficheiro" | "ja_importado" | "conflito_instrutor" | "conflito_aluno";
export interface RowResult { line: number; row?: ImportRow; action: "criar" | "ignorar" | "rejeitar"; issues: IssueCode[]; }
export interface ImportContext { schoolId: string; userSchool: (id: string, role: "aluno" | "instrutor") => string | undefined; existing: (Lesson & { externalId?: string })[]; }
export const ISSUE_LABEL: Record<IssueCode, string> = {
  campo_em_falta: "Campo obrigatório em falta", data_invalida: "Data/hora inválida (AAAA-MM-DDTHH:MM)", duracao_invalida: "Duração fora de 15–240 min",
  aluno_desconhecido: "Aluno inexistente", instrutor_desconhecido: "Instrutor inexistente", outra_escola: "Pessoa de outra escola",
  duplicado_ficheiro: "Repetido no ficheiro", ja_importado: "Já importado (mesmo id externo)", conflito_instrutor: "Instrutor já ocupado neste horário", conflito_aluno: "Aluno já ocupado neste horário",
};
export type RawRow = { [K in keyof ImportRow]?: ImportRow[K] | undefined } & { line: number };
export const CSV_HEADER = "id_externo;aluno;instrutor;inicio;duracao_min;tema";
export const MAX_ROWS = 500;

const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const minutes = (s: string) => Date.parse(`${s}:00Z`) / 60000;
const overlaps = (a: string, ad: number, b: string, bd: number) => minutes(a) < minutes(b) + bd && minutes(b) < minutes(a) + ad;

export function parseCsv(text: string): { rows: RawRow[]; error?: string } {
  const lines = text.replace(/^\ufeff/, "").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  if (lines[0]?.trim() !== CSV_HEADER) return { rows: [], error: `Cabeçalho esperado: ${CSV_HEADER}` };
  if (lines.length - 1 > MAX_ROWS) return { rows: [], error: `Máximo ${MAX_ROWS} linhas por importação.` };
  return { rows: lines.slice(1).map((l, i) => { const [externalId, studentId, instructorId, start, d, ...t] = l.split(";").map((x) => x.trim());
    return { line: i + 2, externalId, studentId, instructorId, start, durationMin: Number(d), topic: t.join(";") }; }) };
}

/** Dry run: classifies every row; never mutates. Rows with conflicts are rejected, never auto-resolved. */
export function preview(rows: RawRow[], ctx: ImportContext): RowResult[] {
  const seen = new Set<string>(); const accepted: ImportRow[] = [];
  return rows.map((r) => {
    const issues: IssueCode[] = [];
    if (!r.externalId || !r.studentId || !r.instructorId || !r.start || !r.topic) issues.push("campo_em_falta");
    if (r.start && (!DT.test(r.start) || Number.isNaN(minutes(r.start)))) issues.push("data_invalida");
    if (!Number.isInteger(r.durationMin) || r.durationMin! < 15 || r.durationMin! > 240) issues.push("duracao_invalida");
    const ss = r.studentId ? ctx.userSchool(r.studentId, "aluno") : undefined; const is = r.instructorId ? ctx.userSchool(r.instructorId, "instrutor") : undefined;
    if (r.studentId && ss === undefined) issues.push("aluno_desconhecido");
    if (r.instructorId && is === undefined) issues.push("instrutor_desconhecido");
    if ((ss && ss !== ctx.schoolId) || (is && is !== ctx.schoolId)) issues.push("outra_escola");
    if (r.externalId && ctx.existing.some((l) => l.externalId === r.externalId)) return { line: r.line, row: r as ImportRow, action: "ignorar", issues: ["ja_importado"] };
    if (r.externalId && seen.has(r.externalId)) issues.push("duplicado_ficheiro");
    if (r.externalId) seen.add(r.externalId);
    if (!issues.length) {
      const row = r as ImportRow;
      const busy = [...ctx.existing.filter((l) => l.status !== "cancelada").map((l) => ({ studentId: l.studentId, instructorId: l.instructorId, start: l.date, durationMin: l.durationMin })), ...accepted];
      if (busy.some((b) => b.instructorId === row.instructorId && overlaps(b.start, b.durationMin, row.start, row.durationMin))) issues.push("conflito_instrutor");
      if (busy.some((b) => b.studentId === row.studentId && overlaps(b.start, b.durationMin, row.start, row.durationMin))) issues.push("conflito_aluno");
      if (!issues.length) { accepted.push(row); return { line: r.line, row, action: "criar", issues }; }
    }
    return { line: r.line, row: r as ImportRow, action: "rejeitar", issues };
  });
}

/** Applies only confirmed "criar" rows; re-applying the same preview is a no-op (idempotent by externalId). */
export function applyImport(existing: (Lesson & { externalId?: string })[], results: RowResult[], confirmed: boolean): (Lesson & { externalId: string })[] {
  if (!confirmed) return [];
  const known = new Set(existing.map((l) => l.externalId).filter(Boolean));
  return results.filter((r) => r.action === "criar" && r.row && !known.has(r.row.externalId)).map((r) => ({
    id: `imp-${r.row!.externalId}`, externalId: r.row!.externalId, studentId: r.row!.studentId, instructorId: r.row!.instructorId,
    date: r.row!.start, durationMin: r.row!.durationMin, topic: r.row!.topic, status: "agendada" as const }));
}

/** Export of scheduled lessons in the same neutral format (ids only, no names or contacts). */
export const exportCsv = (lessons: (Lesson & { externalId?: string })[]) =>
  [CSV_HEADER, ...lessons.map((l) => [l.externalId ?? l.id, l.studentId, l.instructorId, l.date.slice(0, 16), l.durationMin, l.topic.replace(/;/g, ",")].join(";"))].join("\n");
