// Admin rules over demo data. Pure functions so they can move server-side later.
import type { Content, Sale, School, User } from "@/domain/types";

export type Errors = Record<string, string>;
const req = (v: string | undefined) => !v || !v.trim();

export function validateContent(c: Partial<Content> & { priceCents?: number }, existing: Content[], editingId?: string): Errors {
  const e: Errors = {};
  if (req(c.id)) e["id"] = "Identificador obrigatório.";
  else if (!/^[a-z0-9-]+$/.test(c.id!)) e["id"] = "Use apenas minúsculas, números e hífens.";
  else if (c.id !== editingId && existing.some((x) => x.id === c.id)) e["id"] = "Identificador já existe.";
  if (req(c.title)) e["title"] = "Título obrigatório.";
  if (req(c.description)) e["description"] = "Descrição obrigatória.";
  if (c.priceCents === undefined || !Number.isFinite(c.priceCents) || c.priceCents < 0) e["price"] = "Preço não pode ser negativo.";
  if (c.type === "manual" && !(c.pages && c.pages > 0)) e["size"] = "Indique o número de páginas de amostra (> 0).";
  if (c.type === "video" && !(c.durationMin && c.durationMin > 0)) e["size"] = "Indique a duração (> 0 min).";
  return e;
}


export function validateSchool(s: Partial<School>, existing: School[], editingId?: string): Errors {
  const e: Errors = {};
  if (req(s.name)) e["name"] = "Nome obrigatório.";
  else if (existing.some((x) => x.id !== editingId && x.name.trim().toLowerCase() === s.name!.trim().toLowerCase())) e["name"] = "Já existe uma escola com este nome.";
  if (req(s.city)) e["city"] = "Localidade obrigatória.";
  return e;
}

export function validateUser(u: Partial<User>, existing: User[], editingId?: string): Errors {
  const e: Errors = {};
  if (req(u.name)) e["name"] = "Nome obrigatório.";
  if (req(u.email) || !/^[^@\s]+@exemplo\.invalid$/.test(u.email!.trim())) e["email"] = "Use um email fictício terminado em @exemplo.invalid.";
  else if (existing.some((x) => x.id !== editingId && x.email.toLowerCase() === u.email!.trim().toLowerCase())) e["email"] = "Email já usado.";
  if (u.role !== "admin" && !u.schoolId) e["schoolId"] = "Escola obrigatória para este papel.";
  return e;
}

/** Next unique id with a prefix, e.g. nextId("e", schools) → "e4". */
export function nextId(prefix: string, items: { id: string }[]) {
  let n = items.length + 1;
  while (items.some((i) => i.id === `${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

const ORDER: Sale["commissionStatus"][] = ["pendente", "validada", "paga (exemplo)"];
/** Moves a commission one step forward; amount and attribution stay untouched. */
export function advanceCommission(s: Sale): Sale {
  if (s.commissionCents === 0) return s;
  const i = ORDER.indexOf(s.commissionStatus);
  return i < ORDER.length - 1 ? { ...s, commissionStatus: ORDER[i + 1]! } : s;
}

export function summarize(sales: Sale[]) {
  const by = (st: Sale["commissionStatus"]) => sales.filter((s) => s.commissionStatus === st && s.commissionCents > 0).reduce((a, s) => a + s.commissionCents, 0);
  return { count: sales.length, grossCents: sales.reduce((a, s) => a + s.amountCents, 0), withCode: sales.filter((s) => s.code).length, pendente: by("pendente"), validada: by("validada"), paga: by("paga (exemplo)") };
}

export const sinceDate = (today: string | null, days?: number) => {
  if (!days || !today) return "";
  const d = new Date(`${today}T12:00`); d.setDate(d.getDate() - days); return d.toLocaleDateString("sv-SE");
};

/** Aggregated CSV by month: no names, emails or ids of people. */
export function salesCsv(sales: Sale[]) {
  const months = [...new Set(sales.map((s) => s.date.slice(0, 7)))].sort();
  const rows = months.map((m) => { const x = summarize(sales.filter((s) => s.date.startsWith(m))); return [m, x.count, x.withCode, (x.grossCents / 100).toFixed(2), (x.pendente / 100).toFixed(2), (x.validada / 100).toFixed(2), (x.paga / 100).toFixed(2)].join(";"); });
  return ["mes;vendas;com_codigo;valor_bruto_eur;comissoes_pendentes_eur;comissoes_validadas_eur;comissoes_pagas_exemplo_eur", ...rows].join("\n");
}

export function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
