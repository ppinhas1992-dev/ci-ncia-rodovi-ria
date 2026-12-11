import { createFileRoute } from "@tanstack/react-router";
import { Download, Euro, Receipt, Search, Wallet } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { PERIOD_OPTS, Pick } from "@/components/app/admin-kit";
import { MiniBars, Section, StatCard, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { advanceCommission, downloadCsv, salesCsv, sinceDate, summarize } from "@/services/admin";
import { appendAudit } from "@/services/audit";
import { useDemo } from "@/services/demo-store";
import { euro, fmtDate } from "@/services/repository";
import { useLocalToday } from "@/hooks/use-local-today";
import { pageHead } from "@/lib/seo";
import { filterSearch, oneOf, withParam } from "@/services/url-filters";

export const Route = createFileRoute("/admin/vendas")({ validateSearch: filterSearch, head: () => pageHead("Vendas e relatórios", "Vendas, comissões e relatórios fictícios."), component: Page });
const NEXT: Record<string, string> = { pendente: "Validar", validada: "Marcar paga (exemplo)" };

function Page() {
  const { repo, update } = useDemo(); const today = useLocalToday();
  const sp = Route.useSearch(); const nav = Route.useNavigate();
  const set = (k: "estado" | "periodo" | "escola" | "instrutor" | "q", fb: string) => (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, k, v, fb) });
  const status = oneOf(sp.estado, ["todos", "pendente", "validada", "paga (exemplo)"], "todos"); const period = oneOf(sp.periodo, PERIOD_OPTS.map(([k]) => k), "todos");
  const school = oneOf(sp.escola, ["todas", ...repo.schools().map((e) => e.id)], "todas"); const instr = oneOf(sp.instrutor, ["todos", "sem", ...repo.users("instrutor").map((i) => i.id)], "todos"); const q = sp.q ?? "";
  const setStatus = set("estado", "todos"); const setPeriod = set("periodo", "todos"); const setSchool = set("escola", "todas"); const setInstr = set("instrutor", "todos"); const setQ = set("q", "");
  const since = sinceDate(today, period === "todos" ? undefined : Number(period));
  const list = repo.sales().filter((s) => (status === "todos" || s.commissionStatus === status) && (!since || s.date >= since)
    && (school === "todas" || repo.userById(s.studentId)?.schoolId === school)
    && (instr === "todos" || (instr === "sem" ? !s.attributedInstructorId : s.attributedInstructorId === instr))
    && `${repo.contentById(s.contentId)?.title ?? ""} ${s.code ?? ""} ${repo.userById(s.studentId)?.name ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  const t = summarize(list); const instructors = repo.users("instrutor");
  const advance = (id: string) => { update((s) => { const cur = s.sales.find((x) => x.id === id); const nx = cur ? advanceCommission(cur) : undefined; return appendAudit({ ...s, sales: s.sales.map((x) => (x.id === id && nx ? nx : x)) }, "comissao", id, `Comissão: ${cur?.commissionStatus ?? "?"} → ${nx?.commissionStatus ?? "?"} (valor inalterado)`); }); toast.success("Estado atualizado (simulação). Valor e atribuição mantidos."); };
  return (
    <AppShell role="admin" title="Vendas e relatórios" description="Dados fictícios. Atribuição comercial e valores ficam fixos em cada venda."
      actions={<Button variant="outline" disabled={!list.length} onClick={() => { downloadCsv("vendas-agregadas-demo.csv", salesCsv(list)); toast.success("CSV agregado por mês, sem dados pessoais."); }}><Download />Exportar CSV agregado</Button>}>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar vendas" placeholder="Conteúdo, código ou aluno…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Pick label="Período" value={period} onChange={setPeriod} options={PERIOD_OPTS} />
        <Pick label="Escola" value={school} onChange={setSchool} options={[["todas", "Todas as escolas"], ...repo.schools().map((e): [string, string] => [e.id, e.name])]} />
        <Pick label="Instrutor atribuído" value={instr} onChange={setInstr} options={[["todos", "Todos os instrutores"], ["sem", "Sem código"], ...instructors.map((i): [string, string] => [i.id, i.name])]} />
        <Pick label="Estado da comissão" value={status} onChange={setStatus} options={[["todos", "Todos os estados"], ["pendente", "Pendente"], ["validada", "Validada"], ["paga (exemplo)", "Paga (exemplo)"]]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Vendas" value={t.count} hint={`${t.withCode} com código`} icon={Receipt} /><StatCard label="Valor bruto" value={euro(t.grossCents)} hint="Antes de impostos e custos; não é lucro" icon={Euro} />
        <StatCard label="Comissões pendentes" value={euro(t.pendente)} icon={Wallet} /><StatCard label="Validadas · pagas (exemplo)" value={`${euro(t.validada)} · ${euro(t.paga)}`} icon={Wallet} />
      </div>
      <Section title="Comissões por instrutor atribuído" className="mt-6"><MiniBars data={instructors.map((i) => ({ label: i.name.split(" ")[0] ?? i.id, value: list.filter((s) => s.attributedInstructorId === i.id).reduce((a, s) => a + s.commissionCents, 0) }))} format={(n) => euro(n)} /></Section>
      <Section title={`Vendas (${list.length})`} className="mt-4">
        {list.length === 0 ? <p className="text-sm text-muted-foreground">Sem vendas para estes filtros.</p> : <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Aluno</TableHead><TableHead>Conteúdo</TableHead><TableHead>Valor</TableHead><TableHead>Atribuída a</TableHead><TableHead className="hidden lg:table-cell">Instrutor atual</TableHead><TableHead>Comissão</TableHead><TableHead><span className="sr-only">Ação</span></TableHead></TableRow></TableHeader>
          <TableBody>{list.map((s) => <TableRow key={s.id}><TableCell className="whitespace-nowrap">{fmtDate(s.date)}</TableCell><TableCell>{repo.userById(s.studentId)?.name}</TableCell><TableCell>{repo.contentById(s.contentId)?.title}</TableCell><TableCell>{euro(s.amountCents)}</TableCell>
            <TableCell>{s.attributedInstructorId ? repo.userById(s.attributedInstructorId)?.name : "— (sem código)"}</TableCell><TableCell className="hidden text-muted-foreground lg:table-cell">{repo.currentInstructor(s.studentId)?.name ?? "—"}</TableCell>
            <TableCell><StatusPill tone={s.commissionStatus === "pendente" ? "warn" : "info"}>{euro(s.commissionCents)} · {s.commissionCents ? s.commissionStatus : "sem comissão"}</StatusPill></TableCell>
            <TableCell>{s.commissionCents > 0 && NEXT[s.commissionStatus] && <Button size="sm" variant="outline" onClick={() => advance(s.id)}>{NEXT[s.commissionStatus]}</Button>}</TableCell></TableRow>)}</TableBody></Table></div>}
        <p className="mt-3 text-xs text-muted-foreground">Estados de comissão são simulados: não há pagamentos, carteiras nem emissão de documentos fiscais.</p>
      </Section>
    </AppShell>
  );
}
