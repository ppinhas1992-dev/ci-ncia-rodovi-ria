import { describe, expect, it } from "vitest";
import { DEFAULT_TEMPLATES, findTemplate, publishVersion, templateFor, validateTemplate } from "@/services/templates";
import { appendAudit } from "@/services/audit";
import { qualityBy, qualityCsv } from "@/services/quality";
import type { Evaluation } from "@/domain/types";

describe("modelos de avaliação", () => {
  it("nova versão não altera a anterior", () => {
    const next = publishVersion(DEFAULT_TEMPLATES, "t-b-int", { name: "B intermédia v2", competencyIds: ["c1"] }, "2026-12-11");
    expect(findTemplate(next, "t-b-int", 1)?.competencyIds).toHaveLength(6);
    expect(findTemplate(next, "t-b-int", 2)?.competencyIds).toEqual(["c1"]);
    expect(templateFor(next, "B", "intermedia")?.version).toBe(2);
  });
  it("escolhe por categoria e fase, com recurso a outra fase", () => {
    expect(templateFor(DEFAULT_TEMPLATES, "B", "inicial")?.id).toBe("t-b-ini");
    expect(templateFor(DEFAULT_TEMPLATES, "A", "pre-exame")?.id).toBe("t-a-int");
  });
  it("valida nome, competências e escala de 5 níveis", () => {
    expect(Object.keys(validateTemplate({ name: "x", competencyIds: [], scale: ["a"] }))).toEqual(["name", "competencyIds", "scale"]);
  });
});
describe("auditoria e qualidade", () => {
  it("auditoria acrescenta sem reescrever", () => {
    const s1 = appendAudit({ audit: [] as import("@/services/audit").AuditEntry[] }, "preco", "m-b", "Preço 10 → 12", "t1");
    const s2 = appendAudit(s1, "estado", "e1", "inativa", "t2");
    expect(s2.audit.map((a) => a.id)).toEqual(["au-1", "au-2"]); expect(s2.audit[0]).toEqual(s1.audit[0]);
  });
  it("qualidade marca amostra pequena e CSV sem nomes", () => {
    const e = (id: string, notes: string): Evaluation => ({ id, studentId: "s1", instructorId: "i1", date: "2026-12-01", scores: {}, overall: 4, notes, nextPlan: "" });
    const rows = qualityBy([e("1", "ok"), e("2", "")], () => "B");
    expect(rows[0]).toMatchObject({ n: 2, withNotes: 1, withPlan: 0, small: true, avgOverall: 4 });
    const csv = qualityCsv(rows, "teste"); expect(csv).not.toMatch(/s1|i1|Inês/);
  });
});
