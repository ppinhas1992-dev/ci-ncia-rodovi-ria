// Simulated admin audit trail (local only, not a real audit). Stores entity ids and field names, never personal data.
export type AuditAction = "conteudo" | "preco" | "estado" | "comissao" | "modelo" | "definicoes";
export interface AuditEntry { id: string; at: string; actorRole: "admin"; action: AuditAction; entityId: string; summary: string; }
export const AUDIT_LABEL: Record<AuditAction, string> = { conteudo: "Conteúdo", preco: "Preço", estado: "Estado de entidade", comissao: "Comissão", modelo: "Modelo de avaliação", definicoes: "Definições" };

/** merge=true folds rapid edits of the same field (typing) into the last entry if under 60 s old. */
export function appendAudit<S extends { audit: AuditEntry[] }>(s: S, action: AuditAction, entityId: string, summary: string, at = new Date().toISOString(), merge = false): S {
  const last = s.audit.at(-1);
  if (merge && last && last.action === action && last.entityId === entityId && Date.parse(at) - Date.parse(last.at) < 60_000)
    return { ...s, audit: [...s.audit.slice(0, -1), { ...last, summary }] };
  return { ...s, audit: [...s.audit, { id: `au-${s.audit.length + 1}`, at, actorRole: "admin", action, entityId, summary }] };
}
