// Domain types. Shapes mirror a future API; all current data is fictional.
export type Role = "aluno" | "instrutor" | "escola" | "admin";
export type LicenseCategory = "A" | "B" | "C";

export interface School { id: string; name: string; city: string; active?: boolean; }
export interface User { id: string; name: string; role: Role; schoolId?: string; email: string; category?: LicenseCategory; active?: boolean; }

/** Pedagogical link between student and instructor. Historic links keep `to`. */
export interface InstructorLink { id: string; studentId: string; instructorId: string; from: string; to?: string; reason?: string; }

export type ContentType = "manual" | "video";
export interface Content { id: string; type: ContentType; category: LicenseCategory; title: string; description: string; pages?: number; durationMin?: number; status?: "rascunho" | "ativo"; }
export interface CatalogItem { contentId: string; priceCents: number; active: boolean; }
export interface AccessRight { studentId: string; contentId: string; grantedAt: string; source: "compra" | "escola" | "oferta"; }

export interface Competency { id: string; name: string; }
export interface Lesson { id: string; studentId: string; instructorId: string; date: string; durationMin: number; topic: string; status: "agendada" | "realizada" | "cancelada"; }
export interface Evaluation { id: string; lessonId?: string; studentId: string; instructorId: string; date: string; scores: Record<string, number>; overall: number; notes: string; nextPlan: string; templateId?: string; templateVersion?: number; phase?: string; }

export interface DiscountCode { code: string; instructorId: string; discountPct: number; active: boolean; }
/** Sale attribution is commercial: fixed at sale time, independent of later instructor changes. */
export interface Sale { id: string; date: string; studentId: string; contentId: string; amountCents: number; code?: string; attributedInstructorId?: string; commissionCents: number; commissionStatus: "pendente" | "validada" | "paga (exemplo)"; }

export interface QuizQuestion { id: string; category: LicenseCategory; question: string; options: string[]; correct: number; explanation: string; }
export interface PlatformSettings { commissionCents: number; defaultDiscountPct: number; currency: "EUR"; }

/** Simulated only. No device location or background collection. */
export interface PracticePoint { id: string; x: number; y: number; latitude: number; longitude: number; minute: number; km: number; label: string; accuracyM: number; }
export interface PracticeEvent { pointId: string; competencyId: string; note: string; }
/** Local device time of each button press (no location). */
export interface PracticeLogEntry { action: "iniciar" | "pausar" | "retomar" | "terminar" | "validar"; at: string; }
export interface PracticeRecord { lessonId: string; studentId: string; instructorId: string; status: "em curso" | "pausada" | "terminada" | "validada"; step: number; events: PracticeEvent[]; source: "simulado"; log?: PracticeLogEntry[]; }
