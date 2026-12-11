import { describe, expect, it } from "vitest";
import { advanceCommission, salesCsv, summarize, validateContent, validateSchool, validateUser } from "@/services/admin";
import * as mock from "@/data/mock";
import { createRepository } from "@/services/repository";

describe("Administração", () => {
  it("rejeita preço negativo, ID duplicado e campos em falta", () => {
    const e = validateContent({ id: "m-b", type: "manual", title: "", description: "", priceCents: -1, pages: 0 }, mock.contents);
    expect(Object.keys(e).sort()).toEqual(["description", "id", "price", "size", "title"]);
    expect(validateContent({ id: "m-novo", type: "video", title: "T", description: "D", priceCents: 0, durationMin: 5 }, mock.contents)).toEqual({});
  });
  it("valida escolas e utilizadores fictícios", () => {
    expect(validateSchool({ name: mock.schools[0]!.name, city: "" }, mock.schools)).toHaveProperty("city");
    expect(validateUser({ name: "X", email: "real@gmail.com", role: "aluno", schoolId: "e1" }, mock.users)).toHaveProperty("email");
  });
  it("avança a comissão sem alterar valor nem instrutor atribuído", () => {
    const s = mock.sales[2]!; const n = advanceCommission(s);
    expect(n.commissionStatus).toBe("validada"); expect(n.commissionCents).toBe(s.commissionCents); expect(n.attributedInstructorId).toBe(s.attributedInstructorId);
    expect(advanceCommission(advanceCommission(n)).commissionStatus).toBe("paga (exemplo)");
    expect(advanceCommission(mock.sales[5]!)).toEqual(mock.sales[5]);
  });
  it("totaliza só a partir dos registos e exporta CSV sem dados pessoais", () => {
    const t = summarize(mock.sales); expect(t.grossCents).toBe(12315); expect(t.pendente).toBe(1000);
    const csv = salesCsv(mock.sales); expect(csv).not.toMatch(/Inês|exemplo\.invalid|s1|i1/);
  });
  it("conteúdo fora do catálogo mantém acesso; rascunho fica oculto ao aluno", () => {
    const base = { practices: [], plans: [], templates: [], audit: [], importedLessons: [], schools: mock.schools, users: mock.users, contents: mock.contents.map((c) => c.id === "v-b3" ? { ...c, status: "rascunho" as const } : c), catalog: mock.catalog.map((c) => ({ ...c, active: false })), accessRights: mock.accessRights, evaluations: [], instructorLinks: mock.instructorLinks, sales: mock.sales, settings: mock.initialSettings };
    const repo = createRepository(base);
    expect(repo.hasAccess("s1", "m-b")).toBe(true); expect(repo.contents().some((c) => c.id === "m-b")).toBe(true);
    expect(repo.contents().some((c) => c.id === "v-b3")).toBe(false);
  });
});
