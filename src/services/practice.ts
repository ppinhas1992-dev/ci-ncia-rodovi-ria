import type { PracticeRecord, PracticePoint } from "@/domain/types";

// Original schematic, not a real road or recorded journey. Coordinates and times are fictitious.
export const practicePoints: PracticePoint[] = [
  { id: "p0", x: 55, y: 180, latitude: 38.7000, longitude: -9.2000, minute: 0, km: 0, label: "Início" },
  { id: "p1", x: 150, y: 180, latitude: 38.7010, longitude: -9.1990, minute: 10, km: 1.2, label: "Cruzamento" },
  { id: "p2", x: 150, y: 70, latitude: 38.7020, longitude: -9.1980, minute: 20, km: 2.8, label: "Rotunda" },
  { id: "p3", x: 310, y: 70, latitude: 38.7030, longitude: -9.1970, minute: 35, km: 4.1, label: "Estacionamento" },
  { id: "p4", x: 430, y: 180, latitude: 38.7040, longitude: -9.1960, minute: 50, km: 5.6, label: "Fim" },
];
export function transitionPractice(record: PracticeRecord, action: "pausar" | "retomar" | "terminar"): PracticeRecord {
  if (action === "pausar" && record.status === "em curso") return { ...record, status: "pausada", step: Math.min(3, record.step + 1) };
  if (action === "retomar" && record.status === "pausada") return { ...record, status: "em curso" };
  if (action === "terminar" && (record.status === "em curso" || record.status === "pausada")) return { ...record, status: "terminada", step: 4 };
  return record;
}
export const canAnnotate = (r: PracticeRecord) => r.status === "pausada" || r.status === "terminada";
export const canValidate = (r: PracticeRecord, scores: Record<string, number>, ids: string[]) => r.status === "terminada" && ids.every((id) => (scores[id] ?? 0) >= 1 && (scores[id] ?? 0) <= 5);
