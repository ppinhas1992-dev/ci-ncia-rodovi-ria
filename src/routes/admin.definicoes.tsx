import { createFileRoute } from "@tanstack/react-router";
import { appendAudit } from "@/services/audit";
import { AppShell } from "@/components/app/app-shell";
import { Section } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/definicoes")({ head: () => pageHead("Definições", "Definições da plataforma (demo)."), component: Page });

function Page() {
  const { state, update, reset } = useDemo();
  const set = (patch: Partial<typeof state.settings>) => update((s) => appendAudit({ ...s, settings: { ...s.settings, ...patch } }, "definicoes", Object.keys(patch).join(","), `Alterado: ${Object.entries(patch).map(([k, v]) => `${k}=${v}`).join(", ")} (compras futuras)`, undefined, true));
  return (
    <AppShell role="admin" title="Definições" description="Valores de exemplo guardados localmente. Afetam apenas novas vendas simuladas.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Comissões e descontos">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="com">Comissão por venda (€)</Label><Input id="com" type="number" min={0} step="0.5" value={state.settings.commissionCents / 100} onChange={(e) => set({ commissionCents: Math.max(0, Math.round(Number(e.target.value) * 100)) })} /></div>
            <div className="space-y-1.5"><Label htmlFor="disc">Desconto de referência dos códigos (%)</Label><Input id="disc" type="number" min={0} max={100} value={state.settings.defaultDiscountPct} onChange={(e) => set({ defaultDiscountPct: Math.min(100, Math.max(0, Number(e.target.value))) })} /></div>
            <p className="text-xs text-muted-foreground">Valores e percentagens são exemplos ajustáveis, aplicam-se apenas a compras futuras simuladas e dependem de validação legal e fiscal. Sem regras fiscais (IVA, faturação) implementadas.</p>
          </div>
        </Section>
        <Section title="Dados de demonstração">
          <p className="text-sm text-muted-foreground">Todas as alterações (avaliações, compras simuladas, reafetações, preços) ficam apenas neste navegador.</p>
          <Button variant="outline" className="mt-4" onClick={() => { reset(); toast.success("Dados repostos."); }}>Repor dados de demonstração</Button>
        </Section>
      </div>
    </AppShell>
  );
}
