import { describe, expect, it } from "vitest";
import { backoffMs, createFlusher, demoAuthPort, enqueue, flush, MAX_ATTEMPTS, MAX_ITEMS, requeue, TTL_MS, type OutboxItem, type SyncPort } from "@/services/sync-outbox";

const A = { schoolId: "e1", sessionId: "sA" }; const B = { schoolId: "e2", sessionId: "sB" };
const ok: SyncPort = { async send() { return { ok: true }; } };
const down: SyncPort = { async send() { return { ok: false, retryable: true, error: "503" }; } };
const q = (key: string, scope = A, now = 0, box: OutboxItem[] = []) => enqueue(box, "evaluation", key, {}, scope, now).box;

describe("fila offline", () => {
  it("enfileirar é idempotente e tem limite", () => {
    expect(q("k", A, 0, q("k"))).toHaveLength(1);
    let box: OutboxItem[] = []; for (let i = 0; i < MAX_ITEMS; i++) box = q(`k${i}`, A, 0, box);
    expect(enqueue(box, "plan", "extra", {}, A, 0).error).toMatch(/Fila cheia/);
  });
  it("indisponibilidade: repete com backoff e recupera", async () => {
    let r = await flush(q("k"), down, 0, A);
    expect(r.box[0]).toMatchObject({ attempts: 1, status: "pendente", nextAt: backoffMs(1) });
    r = await flush(r.box, ok, 1000, A); expect(r.sent).toEqual([]);
    r = await flush(r.box, ok, backoffMs(1), A); expect(r.sent).toEqual(["k"]); expect(r.box).toEqual([]);
  });
  it("rejeição permanente e tentativas esgotadas ficam preservadas para revisão", async () => {
    const reject: SyncPort = { async send() { return { ok: false, retryable: false, error: "403" }; } };
    expect((await flush(q("k"), reject, 0, A)).box[0]).toMatchObject({ status: "revisao", lastError: "403" });
    let box = q("k2"); for (let t = 1; t <= MAX_ATTEMPTS + 2; t++) box = (await flush(box, down, 10 ** 6 * t, A)).box;
    expect(box[0]).toMatchObject({ status: "revisao", attempts: MAX_ATTEMPTS });
    expect((await flush(box, ok, 10 ** 9, A)).sent).toEqual([]); // revisão nunca é reenviada sozinha
    expect((await flush(requeue(box, "k2", 10 ** 9), ok, 10 ** 9, A)).sent).toEqual(["k2"]);
  });
  it("itens expirados passam a revisão, não desaparecem", async () => {
    const r = await flush(q("k"), ok, TTL_MS + 1, A);
    expect(r.sent).toEqual([]); expect(r.box[0]).toMatchObject({ status: "revisao", lastError: "expirado" });
  });
  it("segregação: só envia itens da sessão/escola atual", async () => {
    const box = q("b", B, 0, q("a"));
    const r = await flush(box, ok, 0, A);
    expect(r.sent).toEqual(["a"]); expect(r.box.map((i) => i.key)).toEqual(["b"]);
  });
  it("concorrência: flushes simultâneos não enviam duas vezes e preservam itens novos", async () => {
    let store = q("k1"); const calls: string[] = []; let release!: () => void; const gate = new Promise<void>((r) => { release = r; });
    const slow: SyncPort = { async send(i) { calls.push(i.key); await gate; return { ok: true }; } };
    const f = createFlusher(() => store, (b) => { store = b; }, slow, () => A, () => 0);
    const p1 = f(); const p2 = f(); expect(p1).toBe(p2);
    store = q("k2", A, 0, store); // chega durante o envio
    release(); await p1;
    expect(calls).toEqual(["k1"]); expect(store.map((i) => i.key)).toEqual(["k2"]);
  });
  it("adaptador demo nunca devolve sessão", async () => { expect(await demoAuthPort.currentSession()).toBeNull(); });
});
