import { createFileRoute } from "@tanstack/react-router";
import { Download, Euro, Receipt, Wallet } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { MiniBars, Section, StatCard, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { euro, fmtDate } from "@/services/repository";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/vendas")({ head: () => pageHead("Vendas e relatórios", "Vendas, comissões e relatórios fictícios."), component: Page });

function Page() {
  const { repo } = useDemo(); const [status, setStatus] = useState("todos");
  const all = repo.sales(); const list = all.filter((s) => status === "todos" || s.commissionStatus === status);
  const instructors = repo.users("instrutor");
  return (
    <AppShell role="admin" title="Vendas e relatórios" description="Dados fictícios. Atribuição comercial guardada em cada venda." actions={<Button variant="outline" onClick={() => toast.info("Exportação de relatórios não disponível no protótipo.")}><Download />Exportar relatório</Button>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Vendas" value={all.length} icon={Receipt} /><StatCard label="Receita bruta" value={euro(all.reduce((a, s) => a + s.amountCents, 0))} icon={Euro} />
        <StatCard label="Comissões" value={euro(all.reduce((a, s) => a + s.commissionCents, 0))} icon={Wallet} />
      </div>
      <Section title="Comissões por instrutor" className="mt-6"><MiniBars data={instructors.map((i) => ({ label: i.name.split(" ")[0] ?? i.id, value: repo.salesAttributedTo(i.id).reduce((a, s) => a + s.commissionCents, 0) }))} format={(n) => euro(n)} /></Section>
      <Section title="Vendas" className="mt-4" action={<Select value={status} onValueChange={setStatus}><SelectTrigger className="w-44" aria-label="Estado da comissão"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os estados</SelectItem><SelectItem value="pendente">Pendente</SelectItem><SelectItem value="validada">Validada</SelectItem><SelectItem value="paga (exemplo)">Paga (exemplo)</SelectItem></SelectContent></Select>}>
        <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Aluno</TableHead><TableHead>Conteúdo</TableHead><TableHead>Valor</TableHead><TableHead>Atribuída a</TableHead><TableHead>Instrutor atual</TableHead><TableHead>Comissão</TableHead></TableRow></TableHeader>
          <TableBody>{list.map((s) => <TableRow key={s.id}><TableCell className="whitespace-nowrap">{fmtDate(s.date)}</TableCell><TableCell>{repo.userById(s.studentId)?.name}</TableCell><TableCell>{repo.contentById(s.contentId)?.title}</TableCell><TableCell>{euro(s.amountCents)}</TableCell>
            <TableCell>{s.attributedInstructorId ? repo.userById(s.attributedInstructorId)?.name : "— (sem código)"}</TableCell><TableCell className="text-muted-foreground">{repo.currentInstructor(s.studentId)?.name ?? "—"}</TableCell>
            <TableCell><StatusPill tone={s.commissionStatus === "pendente" ? "warn" : "info"}>{euro(s.commissionCents)} · {s.commissionStatus}</StatusPill></TableCell></TableRow>)}</TableBody></Table></div>
      </Section>
    </AppShell>
  );
}
