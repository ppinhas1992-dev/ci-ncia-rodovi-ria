import { describe, expect, it } from "vitest";
import { createDemoPorts, type CheckoutPort, type ContentAccessPort } from "@/services/ports";

// Contract every adapter (demo or server) must satisfy.
export function contentContract(make: () => { port: ContentAccessPort; owned: string; notOwned: string }) {
  it("nega conteúdo sem direito de acesso", async () => { const { port, notOwned } = make(); expect((await port.requestDelivery({ contentId: notOwned })).kind).toBe("denied"); });
  it("nunca devolve URL sem prazo nem marca", async () => {
    const { port, owned } = make(); const r = await port.requestDelivery({ contentId: owned });
    if (r.kind === "signed") { expect(Date.parse(r.expiresAt) - Date.now()).toBeLessThanOrEqual(5 * 60_000); expect(r.watermark).not.toBe(""); }
    else expect(r.kind).toBe("demo");
  });
}
export function checkoutContract(make: () => { port: CheckoutPort; id: string; code: string; instructor: string }) {
  it("aplica desconto e fixa o instrutor do código", async () => {
    const { port, id, code, instructor } = make(); const q = await port.quote({ contentId: id, code });
    expect(q.amountCents).toBeLessThanOrEqual(q.listPriceCents); expect(q.amountCents).toBeGreaterThanOrEqual(0); expect(q.attributedInstructorId).toBe(instructor);
  });
  it("sem código não há atribuição comercial", async () => { const { port, id } = make(); expect((await port.quote({ contentId: id })).attributedInstructorId).toBeUndefined(); });
}

const demo = () => createDemoPorts({ hasAccess: (id) => id === "m-b", price: (id) => (id === "m-b" ? 1990 : undefined), code: (c) => (c === "RUI-DEMO10" ? { discountPct: 10, instructorId: "i1" } : undefined) });
describe("Adaptador demo — conteúdos", () => contentContract(() => ({ port: demo().content, owned: "m-b", notOwned: "m-a" })));
describe("Adaptador demo — checkout", () => checkoutContract(() => ({ port: demo().checkout, id: "m-b", code: "RUI-DEMO10", instructor: "i1" })));
