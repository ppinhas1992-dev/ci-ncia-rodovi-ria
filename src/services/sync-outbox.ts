// Offline outbox for future server sync (not wired to any screen or service). Pure logic, testable with fake ports and clocks.
// - Idempotency key per record: retries after a timeout never duplicate on the server.
// - Scope (school + session): a flush only touches items of the signed-in session; another user's items are never sent with the wrong token.
// - Permanent rejections, exhausted retries and expired items are KEPT with status "revisao" for a human; nothing is silently dropped.
export interface Scope { schoolId: string; sessionId: string; }
export interface OutboxItem<T = unknown> { key: string; kind: "evaluation" | "practice-points" | "plan" | "schedule"; payload: T; scope: Scope; createdAt: number; attempts: number; nextAt: number; status: "pendente" | "revisao"; lastError?: string; }
export type SendResult = { ok: true } | { ok: false; retryable: boolean; error: string };
export interface SyncPort { send(item: OutboxItem): Promise<SendResult>; }

export const MAX_ATTEMPTS = 6;
export const MAX_ITEMS = 200;
export const TTL_MS = 7 * 24 * 3600_000;
export const backoffMs = (attempts: number) => Math.min(60_000, 1000 * 2 ** attempts);
const same = (a: Scope, b: Scope) => a.schoolId === b.schoolId && a.sessionId === b.sessionId;

export function enqueue<T>(box: OutboxItem[], kind: OutboxItem["kind"], key: string, payload: T, scope: Scope, now: number): { box: OutboxItem[]; error?: string } {
  if (box.some((i) => i.key === key)) return { box }; // idempotent enqueue
  if (box.length >= MAX_ITEMS) return { box, error: `Fila cheia (${MAX_ITEMS}). Sincronize ou reveja itens antes de continuar.` };
  return { box: [...box, { key, kind, payload, scope, createdAt: now, attempts: 0, nextAt: now, status: "pendente" }] };
}

export async function flush(box: OutboxItem[], port: SyncPort, now: number, scope: Scope): Promise<{ box: OutboxItem[]; sent: string[] }> {
  const out: OutboxItem[] = []; const sent: string[] = [];
  for (const item of box) {
    if (item.status === "revisao" || !same(item.scope, scope)) { out.push(item); continue; }
    if (now - item.createdAt > TTL_MS) { out.push({ ...item, status: "revisao", lastError: "expirado" }); continue; }
    if (item.nextAt > now) { out.push(item); continue; }
    let r: SendResult;
    try { r = await port.send(item); } catch (e) { r = { ok: false, retryable: true, error: e instanceof Error ? e.message : "erro" }; }
    if (r.ok) { sent.push(item.key); continue; }
    const attempts = item.attempts + 1;
    const permanent = !r.retryable || attempts >= MAX_ATTEMPTS;
    out.push({ ...item, attempts, lastError: r.error, nextAt: now + backoffMs(attempts), status: permanent ? "revisao" : "pendente" });
  }
  return { box: out, sent };
}

/** Human decision on a review item: requeue (resets attempts and TTL) — removal is deliberately not offered here. */
export const requeue = (box: OutboxItem[], key: string, now: number) => box.map((i) => (i.key === key && i.status === "revisao" ? { ...i, status: "pendente" as const, attempts: 0, nextAt: now, createdAt: now } : i));

/** Serialises flushes: concurrent calls share the running one, so an item is never sent twice in parallel. */
export function createFlusher(load: () => OutboxItem[], save: (b: OutboxItem[]) => void, port: SyncPort, scope: () => Scope, clock: () => number) {
  let running: Promise<string[]> | null = null;
  return () => {
    running ??= (async () => {
      try { const r = await flush(load(), port, clock(), scope()); save(mergeAfterFlush(load(), r.box, r.sent)); return r.sent; }
      finally { running = null; }
    })();
    return running;
  };
}
/** Items enqueued while a flush was running are kept (merge by key, current flush result wins for its items). */
export function mergeAfterFlush(current: OutboxItem[], flushed: OutboxItem[], sent: string[]): OutboxItem[] {
  const byKey = new Map(flushed.map((i) => [i.key, i]));
  return current.filter((i) => !sent.includes(i.key)).map((i) => byKey.get(i.key) ?? i);
}

export interface SessionInfo { userId: string; roles: { schoolId: string; role: "aluno" | "instrutor" | "direcao" }[]; platformRoles: string[]; }
/** Future auth adapter contract. Roles always come from the server; the client never chooses them. */
export interface AuthPort { currentSession(): Promise<SessionInfo | null>; signOut(): Promise<void>; }
/** Demo adapter: explicit "no session"; the profile selector is navigation only, never authentication. */
export const demoAuthPort: AuthPort = { async currentSession() { return null; }, async signOut() { /* nothing to revoke in demo */ } };
