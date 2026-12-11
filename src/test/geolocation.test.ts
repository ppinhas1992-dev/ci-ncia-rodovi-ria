import { describe, expect, it } from "vitest";
import { createLessonTracker, haversineKm, type GeoSource } from "@/services/geolocation";
import { practiceMetrics, transitionPractice } from "@/services/practice";
import type { PracticeRecord } from "@/domain/types";

type Cb = Parameters<GeoSource["watchPosition"]>[0];
function mockGeo() {
  let cb: Cb | null = null; let cleared = 0; let calls = 0;
  const geo: GeoSource = { watchPosition: (ok) => { cb = ok; calls++; return 7; }, clearWatch: () => { cb = null; cleared++; } };
  const emit = (lat: number, lon: number, accuracy: number, timestamp: number) => cb?.({ coords: { latitude: lat, longitude: lon, accuracy }, timestamp });
  return { geo, emit, stats: () => ({ calls, cleared, watching: cb !== null }) };
}
const opts = { lessonId: "a1", consentId: "c1", lessonStart: 1000, lessonEnd: 100000 };

describe("Módulo de geolocalização (apenas mocks, coordenadas sintéticas)", () => {
  it("exige consentimento da aula", () => { expect(() => createLessonTracker(mockGeo().geo, { ...opts, consentId: "" })).toThrow(); });
  it("não começa fora do horário da aula", () => { const m = mockGeo(); const t = createLessonTracker(m.geo, opts); expect(t.start(200000)).toBe(false); expect(m.stats().calls).toBe(0); });
  it("rejeita pontos imprecisos, fora da janela ou demasiado próximos no tempo", () => {
    const m = mockGeo(); const t = createLessonTracker(m.geo, opts); t.start(1000);
    m.emit(0, 0, 5, 2000); m.emit(0, 0.001, 80, 9000); m.emit(0, 0.001, 5, 3000); m.emit(0, 0.01, 5, 12000); m.emit(0, 0.02, 5, 200000);
    const s = t.summary(); expect(s.points).toBe(2); expect(s.rejected).toBe(3); expect(s.km).toBeCloseTo(1.11, 1);
  });
  it("pausar pára a recolha e nada é registado durante a pausa", () => {
    const m = mockGeo(); const t = createLessonTracker(m.geo, opts); t.start(1000); t.pause();
    expect(m.stats().watching).toBe(false); m.emit(0, 0, 5, 50000); expect(t.summary().points).toBe(0);
  });
  it("calcula distância com a fórmula de haversine", () => { expect(haversineKm({ lat: 0, lon: 0 }, { lat: 0, lon: 1 })).toBeCloseTo(111.19, 1); });
});

describe("Métricas da aula simulada", () => {
  const base: PracticeRecord = { lessonId: "a4", studentId: "s1", instructorId: "i1", source: "simulado", status: "em curso", step: 0, events: [] };
  it("desconta pausas no tempo de condução ativa e assinala pontos de baixa precisão", () => {
    const r = transitionPractice(transitionPractice(base, "pausar", "2026-01-01T10:00:00Z"), "terminar", "2026-01-01T10:50:00Z");
    const m = practiceMetrics(r); expect(m.totalMin).toBe(50); expect(m.pauses).toBe(1); expect(m.activeMin).toBe(47); expect(m.lowQuality).toBe(1);
    expect(r.log?.map((e) => e.action)).toEqual(["pausar", "terminar"]);
  });
  it("não regista no histórico ações inválidas", () => { const ended = transitionPractice(base, "terminar", "t1"); expect(transitionPractice(ended, "retomar", "t2").log).toHaveLength(1); });
});
