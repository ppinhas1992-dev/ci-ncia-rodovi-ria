import { createFileRoute } from "@tanstack/react-router";
import { Copy, Hourglass, Receipt, Wallet } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag, MiniBars, Section, StatCard, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { euro, fmtDate } from "@/services/repository";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/instrutor/comercial")({ head: () => pageHead("Área comercial", "Código de desconto, vendas e comissões de exemplo."), component: Page });
const ME = "i1";

function Page() {
  const { repo } = useDemo();
  const sales = repo.salesAttributedTo(ME);
  const total = sales.reduce((a, s) => a + s.commissionCents, 0);
  const pending = sales.filter((s) => s.commissionStatus !== "paga (exemplo)").reduce((a, s) => a + s.commissionCents, 0);
  const code = repo.codesOf(ME)[0];
  const current = new Set(repo.studentsOfInstructor(ME).map((s) => s.id));
  const months = ["mai", "jun", "jul", "ago", "set", "out", "nov", "dez"].map((m, i) => ({ label: m, value: sales.filter((s) => new Date(s.date).getMonth() === i + 4).length }));
  return (
    <AppShell role="instrutor" title="Área comercial" description={`Valores de exemplo: ${euro(repo.settings().commissionCents)} por venda. Sem pagamentos nem levantamentos reais.`}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Vendas atribuídas" value={sales.length} icon={Receipt} />
        <StatCard label="Comissões totais" value={euro(total)} icon={Wallet} />
        <StatCard label="Saldo pendente" value={euro(pending)} icon={Hourglass} hint="Não levantável (demo)" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
        <Section title="Código pessoal" action={<DemoTag />}>
          {code ? <><p className="rounded-md border-2 border-dashed border-brand-accent p-3 text-center font-mono text-lg font-semibold">{code.code}</p>
            <p className="mt-2 text-sm text-muted-foreground">{code.discountPct}% de desconto para o aluno.</p>
            <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => { void navigator.clipboard?.writeText(code.code); toast.success("Código copiado."); }}><Copy />Copiar código</Button></>
            : <p className="text-sm text-muted-foreground">Sem código ativo.</p>}
        </Section>
        <Section title="Vendas por mês"><MiniBars data={months} /></Section>
      </div>
      <Section title="Histórico de vendas e comissões" className="mt-4">
        <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Aluno</TableHead><TableHead>Conteúdo</TableHead><TableHead>Comissão</TableHead><TableHead>Estado</TableHead></TableRow></TableHeader>
          <TableBody>{sales.map((s) => (
            <TableRow key={s.id}><TableCell className="whitespace-nowrap">{fmtDate(s.date)}</TableCell><TableCell>{repo.userById(s.studentId)?.name}{!current.has(s.studentId) && <span className="ml-1 text-xs text-muted-foreground">(já não é seu aluno)</span>}</TableCell>
              <TableCell>{repo.contentById(s.contentId)?.title}</TableCell><TableCell>{euro(s.commissionCents)}</TableCell>
              <TableCell><StatusPill tone={s.commissionStatus === "pendente" ? "warn" : s.commissionStatus === "validada" ? "info" : "ok"}>{s.commissionStatus}</StatusPill></TableCell></TableRow>))}</TableBody></Table></div>
        <p className="mt-3 text-xs text-muted-foreground">A atribuição comercial fica registada na venda e não muda se o aluno mudar de instrutor. Sem regras fiscais aplicadas.</p>
      </Section>
    </AppShell>
  );
}
