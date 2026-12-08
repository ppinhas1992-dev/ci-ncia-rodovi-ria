import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ShoppingBag, Tag } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag, Section, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/services/demo-store";
import { applyDiscount, euro, fmtDate } from "@/services/repository";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/aluno/compras")({
  validateSearch: z.object({ item: z.string().optional() }),
  head: () => pageHead("Compras", "Simulação de compra com código do instrutor."), component: Page,
});
const ME = "s1";

function Page() {
  const { item } = Route.useSearch();
  const { repo, update } = useDemo();
  const available = repo.contents().filter((c) => !repo.hasAccess(ME, c.id) && repo.catalogItem(c.id)?.active);
  const [sel, setSel] = useState(item && available.some((c) => c.id === item) ? item : available[0]?.id ?? "");
  const [codeText, setCodeText] = useState(""); const [applied, setApplied] = useState<string | null>(null);
  const code = applied ? repo.findCode(applied) : undefined;
  const base = repo.catalogItem(sel)?.priceCents ?? 0;
  const total = code ? applyDiscount(base, code.discountPct) : base;
  const mySales = repo.sales().filter((s) => s.studentId === ME);

  const simulate = () => {
    if (!sel) return;
    const commission = code ? repo.settings().commissionCents : 0;
    update((s) => ({ ...s,
      accessRights: [...s.accessRights, { studentId: ME, contentId: sel, grantedAt: new Date().toISOString().slice(0, 10), source: "compra" }],
      sales: [...s.sales, { id: `sim-${s.sales.length + 1}`, date: new Date().toISOString().slice(0, 10), studentId: ME, contentId: sel, amountCents: total, ...(code ? { code: code.code, attributedInstructorId: code.instructorId } : {}), commissionCents: commission, commissionStatus: "pendente" }],
    }));
    toast.success("Compra simulada registada localmente. Nenhum pagamento foi efetuado.");
    setApplied(null); setCodeText(""); setSel(available.find((c) => c.id !== sel)?.id ?? "");
  };

  return (
    <AppShell role="aluno" title="Compras" description="Simulação: não existe checkout nem transação real.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Simular compra" action={<DemoTag>Simulação</DemoTag>}>
          {available.length === 0 ? <p className="text-sm text-muted-foreground">Já tem acesso a todos os conteúdos disponíveis.</p> : (
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>Conteúdo</Label><Select value={sel} onValueChange={setSel}><SelectTrigger aria-label="Conteúdo"><SelectValue /></SelectTrigger><SelectContent>{available.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="code">Código do instrutor (opcional)</Label>
              <div className="flex gap-2"><Input id="code" placeholder="ex.: RUI-DEMO10" value={codeText} onChange={(e) => setCodeText(e.target.value)} />
                <Button variant="outline" onClick={() => { if (repo.findCode(codeText)) { setApplied(codeText); toast.success("Código aplicado."); } else { setApplied(null); toast.error("Código inválido ou inativo."); } }}><Tag />Aplicar</Button></div>
              {code && <p className="text-xs text-success">Desconto de {code.discountPct}% · venda atribuída a {repo.userById(code.instructorId)?.name}</p>}</div>
            <div className="rounded-md bg-muted p-3 text-sm"><div className="flex justify-between"><span>Preço</span><span>{euro(base)}</span></div>
              {code && <div className="flex justify-between text-success"><span>Desconto</span><span>−{euro(base - total)}</span></div>}
              <div className="mt-1 flex justify-between font-semibold"><span>Total (fictício)</span><span>{euro(total)}</span></div>
              <p className="mt-1 text-xs text-muted-foreground">Preços de exemplo, sem regras fiscais aplicadas.</p></div>
            <Button className="w-full" onClick={simulate}><ShoppingBag />Simular compra</Button>
          </div>)}
        </Section>
        <Section title="Histórico de compras">
          {mySales.length === 0 ? <p className="text-sm text-muted-foreground">Ainda sem compras.</p> : <ul className="divide-y">{mySales.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3 text-sm"><CheckCircle2 className="h-4 w-4 shrink-0 text-success" /><div className="min-w-0 flex-1"><p className="truncate font-medium">{repo.contentById(s.contentId)?.title}</p><p className="text-xs text-muted-foreground">{fmtDate(s.date)}{s.code ? ` · código ${s.code}` : ""}</p></div><span className="shrink-0">{euro(s.amountCents)}</span>{s.id.startsWith("sim") && <StatusPill tone="warn">Simulada</StatusPill>}</li>))}</ul>}
        </Section>
      </div>
    </AppShell>
  );
}
