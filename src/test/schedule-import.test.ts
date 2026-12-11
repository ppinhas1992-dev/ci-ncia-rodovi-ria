import { describe, expect, it } from "vitest";
import { applyImport, CSV_HEADER, exportCsv, parseCsv, preview, type ImportContext } from "@/services/schedule-import";

const people: Record<string, [string, "aluno" | "instrutor"]> = { s1: ["e1", "aluno"], s2: ["e1", "aluno"], s9: ["e2", "aluno"], i1: ["e1", "instrutor"], i2: ["e1", "instrutor"] };
const ctx = (existing: ImportContext["existing"] = []): ImportContext => ({ schoolId: "e1", existing, userSchool: (id, role) => (people[id]?.[1] === role ? people[id]![0] : undefined) });
const csv = (...l: string[]) => [CSV_HEADER, ...l].join("\n");
const run = (text: string, c = ctx()) => preview(parseCsv(text).rows, c);

describe("importação de horários (contrato AGE, dados sintéticos)", () => {
  it("rejeita cabeçalho errado", () => { expect(parseCsv("a;b").error).toBeDefined(); });
  it("valida campos, data, duração, pessoas e escola", () => {
    const r = run(csv("x1;s1;i1;2027-01-10 10:00;50;T", "x2;s1;i1;2027-01-10T10:00;5;T", "x3;s404;i1;2027-01-10T11:00;50;T", "x4;s9;i1;2027-01-10T12:00;50;T", "x5;s1;;2027-01-10T13:00;50;T"));
    expect(r.map((x) => x.issues[0])).toEqual(["data_invalida", "duracao_invalida", "aluno_desconhecido", "outra_escola", "campo_em_falta"]);
    expect(r.every((x) => x.action === "rejeitar")).toBe(true);
  });
  it("deteta duplicados no ficheiro e conflitos de horário (também entre linhas)", () => {
    const existing = [{ id: "a1", studentId: "s2", instructorId: "i2", date: "2027-01-10T10:00", durationMin: 50, topic: "t", status: "agendada" as const }];
    const r = run(csv("x1;s1;i1;2027-01-10T10:00;50;T", "x1;s1;i1;2027-01-11T10:00;50;T", "x2;s2;i1;2027-01-10T10:30;50;T", "x3;s1;i2;2027-01-10T10:40;30;T"), ctx(existing));
    expect(r.map((x) => [x.action, x.issues.join(",")])).toEqual([["criar", ""], ["rejeitar", "duplicado_ficheiro"], ["rejeitar", "conflito_instrutor,conflito_aluno"], ["rejeitar", "conflito_instrutor,conflito_aluno"]]);
  });
  it("aulas canceladas não bloqueiam e contiguidade não é conflito", () => {
    const existing = [{ id: "a1", studentId: "s1", instructorId: "i1", date: "2027-01-10T10:00", durationMin: 50, topic: "t", status: "cancelada" as const }];
    expect(run(csv("x1;s1;i1;2027-01-10T10:00;50;T", "x2;s1;i1;2027-01-10T10:50;50;T"), ctx(existing)).map((x) => x.action)).toEqual(["criar", "criar"]);
  });
  it("sem confirmação não aplica; reaplicar é idempotente", () => {
    const res = run(csv("x1;s1;i1;2027-01-10T10:00;50;T"));
    expect(applyImport([], res, false)).toEqual([]);
    const created = applyImport([], res, true); expect(created).toHaveLength(1);
    expect(applyImport(created, res, true)).toEqual([]);
    expect(run(csv("x1;s1;i1;2027-01-10T10:00;50;T"), ctx(created))[0]).toMatchObject({ action: "ignorar", issues: ["ja_importado"] });
  });
  it("exportação usa o mesmo formato e volta a importar sem diferenças", () => {
    const created = applyImport([], run(csv("x1;s1;i1;2027-01-10T10:00;50;Rotundas")), true);
    const back = parseCsv(exportCsv(created)).rows[0];
    expect(back).toMatchObject({ externalId: "x1", studentId: "s1", start: "2027-01-10T10:00", durationMin: 50, topic: "Rotundas" });
    expect(exportCsv(created)).not.toMatch(/Inês|@/);
  });
});
