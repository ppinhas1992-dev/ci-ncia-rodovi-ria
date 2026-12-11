// Ports for the future server. The demo adapter never returns real files, keys or locations.
// A production adapter must call authenticated server functions; authorization is decided server-side.

export interface SignedContentUrl { kind: "signed"; url: string; expiresAt: string; watermark: string }
export interface DemoContentPreview { kind: "demo"; reason: string }
export type ContentDelivery = SignedContentUrl | DemoContentPreview | { kind: "denied"; reason: string };

export interface ContentAccessPort {
  /** Server checks the entitlement and returns a short-lived URL (≤ 5 min) with a per-user watermark id. */
  requestDelivery(input: { contentId: string; version?: number }): Promise<ContentDelivery>;
}
export interface CheckoutPort {
  /** Server prices from the catalogue, validates the code and snapshots attribution. Client never sends amounts. */
  quote(input: { contentId: string; code?: string }): Promise<{ listPriceCents: number; amountCents: number; discountPct: number; attributedInstructorId?: string }>;
}
export interface PracticeSyncPort {
  /** Uploads buffered points for an open, consented session; server rejects points outside the lesson window. */
  uploadPoints(input: { lessonId: string; points: { seq: number; t: string; lat: number; lon: number; accuracyM?: number }[] }): Promise<{ accepted: number; rejected: number }>;
}

export function createDemoPorts(deps: { hasAccess: (contentId: string) => boolean; price: (contentId: string) => number | undefined; code: (c: string) => { discountPct: number; instructorId: string } | undefined }) {
  const content: ContentAccessPort = {
    async requestDelivery({ contentId }) {
      if (!deps.hasAccess(contentId)) return { kind: "denied", reason: "Sem direito de acesso (demonstração)." };
      return { kind: "demo", reason: "Protótipo: apenas páginas de amostra originais, sem ficheiro real." };
    },
  };
  const checkout: CheckoutPort = {
    async quote({ contentId, code }) {
      const list = deps.price(contentId);
      if (list === undefined) throw new Error("Conteúdo fora do catálogo.");
      const c = code ? deps.code(code) : undefined;
      const pct = c?.discountPct ?? 0;
      return { listPriceCents: list, amountCents: Math.round(list * (1 - pct / 100)), discountPct: pct, ...(c ? { attributedInstructorId: c.instructorId } : {}) };
    },
  };
  const practice: PracticeSyncPort = { async uploadPoints() { return { accepted: 0, rejected: 0 }; } };
  return { content, checkout, practice };
}
