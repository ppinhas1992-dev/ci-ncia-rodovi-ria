// Offline outbox for future server sync (not wired to any real service). Pure logic, testable with fake ports and clocks.
// Each item carries an idempotency key so retries after a timeout never create duplicates on the server.
export interface OutboxItem<T = unknown> { key: string; kind: "evaluation" | "practice-points" | "plan"; payload: T; attempts: number; nextAt: number; lastError?: string; }
export type SendResult = { ok: true } | { ok: false; retryable: boolean; error: string };
export interface SyncPort { send(item: OutboxItem): Promise<SendResult>; }

export const MAX_ATTEMPTS = 6;
export const backoffMs = (attempts: number) => Math.min(60_000, 1000 * 2 ** attempts);

export function enqueue<T>(box: OutboxItem[], kind: OutboxItem["kind"], key: string, payload: T, now: number): OutboxItem[] {
  if (box.some((i) => i.key === key)) return box; // idempotent enqueue
  return [...box, { key, kind, payload, attempts: 0, nextAt: now }];
}

/** Sends due items in order. Network errors keep items for retry with backoff; permanent rejections move to `failed` for human review. */
export async function flush(box: OutboxItem[], port: SyncPort, now: number): Promise<{ box: OutboxItem[]; sent: string[]; failed: OutboxItem[] }> {
  const keep: OutboxItem[] = []; const sent: string[] = []; const failed: OutboxItem[] = [];
  for (const item of box) {
    if (item.nextAt > now) { keep.push(item); continue; }
    let r: SendResult;
    try { r = await port.send(item); } catch (e) { r = { ok: false, retryable: true, error: e instanceof Error ? e.message : "erro" }; }
    if (r.ok) { sent.push(item.key); continue; }
    const attempts = item.attempts + 1;
    const next = { ...item, attempts, lastError: r.error, nextAt: now + backoffMs(attempts) };
    if (!r.retryable || attempts >= MAX_ATTEMPTS) failed.push(next); else keep.push(next);
  }
  return { box: keep, sent, failed };
}

export interface SessionInfo { userId: string; roles: { schoolId: string; role: "aluno" | "instrutor" | "direcao" }[]; platformRoles: string[]; }
/** Future auth adapter contract. Roles always come from the server; the client never chooses them. */
export interface AuthPort { currentSession(): Promise<SessionInfo | null>; signOut(): Promise<void>; }
/** Demo adapter: explicit "no session"; the profile selector is navigation only, never authentication. */
export const demoAuthPort: AuthPort = { async currentSession() { return null; }, async signOut() { /* nothing to revoke in demo */ } };
