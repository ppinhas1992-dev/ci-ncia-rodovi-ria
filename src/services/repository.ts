// Read-side repository over demo data. Same method names can later call a server API.
import * as mock from "@/data/mock";
import type { DemoState } from "./demo-store";
import type { Evaluation, Role } from "@/domain/types";

export function createRepository(state: DemoState) {
  const userById = (id: string) => state.users.find((u) => u.id === id);
  const currentLink = (studentId: string) => state.instructorLinks.find((l) => l.studentId === studentId && !l.to);
  const evaluationsFor = (studentId: string) =>
    state.evaluations.filter((e) => e.studentId === studentId).sort((a, b) => a.date.localeCompare(b.date));
  return {
    users: (role?: Role, schoolId?: string) => state.users.filter((u) => (!role || u.role === role) && (!schoolId || u.schoolId === schoolId)),
    userById,
    schools: () => state.schools,
    schoolById: (id?: string) => state.schools.find((s) => s.id === id),
    /** Student-facing: drafts hidden unless already owned elsewhere via accessRights. */
    contents: () => state.contents.filter((c) => c.status !== "rascunho"),
    allContents: () => state.contents,
    contentById: (id: string) => state.contents.find((c) => c.id === id),
    catalogItem: (contentId: string) => state.catalog.find((c) => c.contentId === contentId),
    hasAccess: (studentId: string, contentId: string) => state.accessRights.some((a) => a.studentId === studentId && a.contentId === contentId),
    currentLink,
    currentInstructor: (studentId: string) => { const l = currentLink(studentId); return l ? userById(l.instructorId) : undefined; },
    linkHistory: (studentId: string) => state.instructorLinks.filter((l) => l.studentId === studentId).sort((a, b) => a.from.localeCompare(b.from)),
    studentsOfInstructor: (instructorId: string) =>
      state.instructorLinks.filter((l) => l.instructorId === instructorId && !l.to).map((l) => userById(l.studentId)).filter((u) => u !== undefined),
    lessonsFor: (filter: { studentId?: string; instructorId?: string }) =>
      mock.lessons.filter((l) => (!filter.studentId || l.studentId === filter.studentId) && (!filter.instructorId || l.instructorId === filter.instructorId)).sort((a, b) => a.date.localeCompare(b.date)),
    evaluationsFor,
    latestScores: (studentId: string) => averageLatest(evaluationsFor(studentId)),
    competencies: () => mock.competencies,
    codesOf: (instructorId: string) => mock.discountCodes.filter((c) => c.instructorId === instructorId),
    findCode: (code: string) => mock.discountCodes.find((c) => c.active && c.code.toUpperCase() === code.trim().toUpperCase()),
    sales: () => state.sales,
    /** Commercial attribution only: uses the sale's stored instructor, never the current pedagogical link. */
    salesAttributedTo: (instructorId: string) => state.sales.filter((s) => s.attributedInstructorId === instructorId),
    quiz: () => mock.quizQuestions,
    samplePages: () => mock.samplePages,
    settings: () => state.settings,
  };
}
export type Repository = ReturnType<typeof createRepository>;

/** Latest score per competency (0 when never evaluated). */
export function averageLatest(evals: Evaluation[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of evals) for (const [k, v] of Object.entries(e.scores)) out[k] = v;
  return out;
}

export const euro = (cents: number) => new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(cents / 100);
export const fmtDate = (iso: string) => new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(iso));
export const fmtDateTime = (iso: string) => new Intl.DateTimeFormat("pt-PT", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
/** Price after a percentage discount, rounded to the cent. */
export const applyDiscount = (cents: number, pct: number) => Math.round(cents * (1 - pct / 100));
