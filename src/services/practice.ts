import type { PracticeRecord, PracticePoint } from "@/domain/types";

// Original schematic, not a real road or recorded journey. Coordinates and times are fictitious.
export const practicePoints: PracticePoint[] = [
  { id: "p0", x: 55, y: 180, latitude: 38.7000, longitude: -9.2000, minute: 0, km: 0, label: "Início", accuracyM: 8 },
  { id: "p1", x: 150, y: 180, latitude: 38.7010, longitude: -9.1990, minute: 10, km: 1.2, label: "Cruzamento", accuracyM: 12 },
  { id: "p2", x: 150, y: 70, latitude: 38.7020, longitude: -9.1980, minute: 20, km: 2.8, label: "Rotunda", accuracyM: 35 },
  { id: "p3", x: 310, y: 70, latitude: 38.7030, longitude: -9.1970, minute: 35, km: 4.1, label: "Estacionamento", accuracyM: 6 },
  { id: "p4", x: 430, y: 180, latitude: 38.7040, longitude: -9.1960, minute: 50, km: 5.6, label: "Fim", accuracyM: 9 },
];
/** Simulated minutes spent parked per pause; excluded from active driving time. */
export const PAUSE_MIN = 3;
/** Points with simulated accuracy worse than this are flagged as low quality, never silently used. */
export const MAX_ACCURACY_M = 25;
export function transitionPractice(record: PracticeRecord, action: "pausar" | "retomar" | "terminar", at?: string): PracticeRecord {
  const next = baseTransition(record, action);
  return next === record || !at ? next : { ...next, log: [...(record.log ?? []), { action, at }] };
}
function baseTransition(record: PracticeRecord, action: "pausar" | "retomar" | "terminar"): PracticeRecord {
  if (action === "pausar" && record.status === "em curso") return { ...record, status: "pausada", step: Math.min(3, record.step + 1) };
  if (action === "retomar" && record.status === "pausada") return { ...record, status: "em curso" };
  if (action === "terminar" && (record.status === "em curso" || record.status === "pausada")) return { ...record, status: "terminada", step: 4 };
  return record;
}
export const canAnnotate = (r: PracticeRecord) => r.status === "pausada" || r.status === "terminada";
export const canValidate = (r: PracticeRecord, scores: Record<string, number>, ids: string[]) => r.status === "terminada" && ids.every((id) => (scores[id] ?? 0) >= 1 && (scores[id] ?? 0) <= 5);

export function practiceMetrics(r: PracticeRecord) {
  const pts = practicePoints.slice(0, r.step + 1);
  const last = pts.at(-1);
  const pauses = (r.log ?? []).filter((e) => e.action === "pausar").length;
  const total = last?.minute ?? 0;
  const low = pts.filter((p) => p.accuracyM > MAX_ACCURACY_M).length;
  return { totalMin: total, activeMin: Math.max(0, total - pauses * PAUSE_MIN), pauses, km: last?.km ?? 0, points: pts.length, lowQuality: low, avgAccuracyM: pts.length ? Math.round(pts.reduce((a, p) => a + p.accuracyM, 0) / pts.length) : 0 };
}
export const isOpen = (r: PracticeRecord) => r.status === "em curso" || r.status === "pausada";
