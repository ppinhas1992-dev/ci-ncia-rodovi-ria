// Isolated Web geolocation module for a FUTURE real implementation. Not imported by any screen of the prototype:
// the shared demo never asks for permission or reads the device position. Tests drive it with mocks only.
//
// Limits (Web): foreground only; screen lock / background tab suspends watchPosition; no offline sync here.
// Native background tracking needs a reviewed native module and on-device tests.

export interface GeoFix { lat: number; lon: number; accuracyM: number; t: number }
export interface GeoSource {
  watchPosition(ok: (p: { coords: { latitude: number; longitude: number; accuracy: number }; timestamp: number }) => void, err: (e: { code: number; message: string }) => void, opts?: { enableHighAccuracy?: boolean; maximumAge?: number; timeout?: number }): number;
  clearWatch(id: number): void;
}
export interface TrackerOptions { lessonId: string; consentId: string; lessonStart: number; lessonEnd: number; maxAccuracyM?: number; minIntervalMs?: number; onError?: (msg: string) => void }

export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Collects fixes only while running, inside the lesson window, with a consent id. Pausing stops the watch. */
export function createLessonTracker(geo: GeoSource, o: TrackerOptions) {
  if (!o.consentId || !o.lessonId) throw new Error("Consentimento da aula obrigatório.");
  const maxAcc = o.maxAccuracyM ?? 25, minGap = o.minIntervalMs ?? 5000;
  const fixes: GeoFix[] = []; let rejected = 0; let watch: number | null = null;
  const onFix = (p: { coords: { latitude: number; longitude: number; accuracy: number }; timestamp: number }) => {
    const f: GeoFix = { lat: p.coords.latitude, lon: p.coords.longitude, accuracyM: p.coords.accuracy, t: p.timestamp };
    const prev = fixes.at(-1);
    if (f.t < o.lessonStart || f.t > o.lessonEnd || f.accuracyM > maxAcc || (prev && f.t - prev.t < minGap)) { rejected++; return; }
    fixes.push(f);
  };
  const onErr = (e: { code: number; message: string }) => o.onError?.(e.code === 1 ? "Permissão de localização recusada." : e.code === 3 ? "Sem sinal de localização (tempo esgotado)." : "Localização indisponível.");
  return {
    start(now: number) { if (watch !== null || now < o.lessonStart || now > o.lessonEnd) return false; watch = geo.watchPosition(onFix, onErr, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }); return true; },
    pause() { if (watch !== null) { geo.clearWatch(watch); watch = null; } },
    stop() { this.pause(); return this.summary(); },
    get running() { return watch !== null; },
    summary() {
      let km = 0; for (let i = 1; i < fixes.length; i++) { const a = fixes[i - 1], b = fixes[i]; if (a && b) km += haversineKm(a, b); }
      return { lessonId: o.lessonId, points: fixes.length, rejected, km: Math.round(km * 100) / 100, fixes: [...fixes] };
    },
  };
}
