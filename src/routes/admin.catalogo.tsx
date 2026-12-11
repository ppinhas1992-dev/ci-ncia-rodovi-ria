import { createFileRoute } from "@tanstack/react-router";
import { appendAudit } from "@/services/audit";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag } from "@/components/app/ui-kit";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { applyDiscount, euro } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/catalogo")({ head: () => pageHead("Catálogo e preços", "Preços configuráveis de exemplo."), component: Page });

function Page() {
  const { repo, state, update } = useDemo();
  const pct = state.settings.defaultDiscountPct;
  const setItem = (id: string, patch: { priceCents?: number; active?: boolean }) => update((s) => appendAudit({ ...s, catalog: s.catalog.map((c) => (c.contentId === id ? { ...c, ...patch } : c)) }, patch.priceCents !== undefined ? "preco" : "estado", id, patch.priceCents !== undefined ? `Preço para compras futuras: ${(patch.priceCents / 100).toFixed(2)} €` : `Catálogo: ${patch.active ? "à venda" : "fora do catálogo"}`, undefined, patch.priceCents !== undefined));
  return (
    <AppShell role="admin" title="Catálogo e preços" description="Preços fictícios editáveis localmente. Sem regras fiscais.">
      <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Conteúdo</TableHead><TableHead>Preço (€)</TableHead><TableHead>Com código −{pct}% <DemoTag /></TableHead><TableHead>Ativo</TableHead></TableRow></TableHeader>
        <TableBody>{state.catalog.map((c) => <TableRow key={c.contentId}><TableCell className="font-medium">{repo.contentById(c.contentId)?.title}</TableCell>
          <TableCell><Input type="number" min={0} step="0.01" className="w-28" aria-label={`Preço de ${repo.contentById(c.contentId)?.title ?? ""}`} value={(c.priceCents / 100).toFixed(2)} onChange={(e) => setItem(c.contentId, { priceCents: Math.max(0, Math.round(Number(e.target.value) * 100)) })} /></TableCell>
          <TableCell>{euro(applyDiscount(c.priceCents, pct))}</TableCell><TableCell><Switch checked={c.active} onCheckedChange={(v) => setItem(c.contentId, { active: v })} aria-label="Ativo no catálogo" /></TableCell></TableRow>)}</TableBody></Table></div>
    </AppShell>
  );
}
