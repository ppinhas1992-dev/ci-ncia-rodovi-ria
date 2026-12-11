import { describe, expect, it } from "vitest";
import { backoffMs, demoAuthPort, enqueue, flush, MAX_ATTEMPTS, type SyncPort } from "@/services/sync-outbox";

const fakeServer = () => { const seen = new Set<string>(); let down = false; let throwNext = false;
  const port: SyncPort = { async send(i) { if (throwNext) { throwNext = false; throw new Error("timeout"); } if (down) return { ok: false, retryable: true, error: "503" }; seen.add(i.key); return { ok: true }; } };
  return { port, seen, setDown: (v: boolean) => { down = v; }, throwOnce: () => { throwNext = true; } }; };

describe("fila de sincronização offline", () => {
  it("enfileirar é idempotente", () => {
    const b = enqueue(enqueue([], "evaluation", "av-1", {}, 0), "evaluation", "av-1", {}, 0);
    expect(b).toHaveLength(1);
  });
  it("indisponibilidade mantém itens e recupera depois do backoff", async () => {
    const s = fakeServer(); s.setDown(true);
    let r = await flush(enqueue([], "evaluation", "av-1", {}, 0), s.port, 0);
    expect(r.box[0]).toMatchObject({ attempts: 1, lastError: "503", nextAt: backoffMs(1) });
    s.setDown(false);
    r = await flush(r.box, s.port, 1000); expect(r.sent).toEqual([]); // ainda em espera
    r = await flush(r.box, s.port, backoffMs(1)); expect(r.sent).toEqual(["av-1"]); expect(r.box).toEqual([]);
  });
  it("exceção de rede é tratada como repetível", async () => {
    const s = fakeServer(); s.throwOnce();
    const r = await flush(enqueue([], "plan", "p-1", {}, 0), s.port, 0);
    expect(r.box[0]?.lastError).toBe("timeout");
  });
  it("rejeição permanente ou tentativas esgotadas vão para revisão", async () => {
    const reject: SyncPort = { async send() { return { ok: false, retryable: false, error: "403" }; } };
    expect((await flush(enqueue([], "plan", "p-2", {}, 0), reject, 0)).failed).toHaveLength(1);
    const down: SyncPort = { async send() { return { ok: false, retryable: true, error: "503" }; } };
    let box = enqueue([], "plan", "p-3", {}, 0); let failed = 0;
    for (let t = 0; t < MAX_ATTEMPTS; t++) { const r = await flush(box, down, 10 ** 9 * (t + 1)); box = r.box; failed += r.failed.length; }
    expect(failed).toBe(1); expect(box).toEqual([]);
  });
  it("adaptador demo nunca devolve sessão", async () => { expect(await demoAuthPort.currentSession()).toBeNull(); });
});
