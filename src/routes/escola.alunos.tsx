import { createFileRoute } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { EvaluationList, StudentProgress } from "@/components/app/student-views";
import { EmptyState } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/escola/alunos")({ head: () => pageHead("Alunos da escola", "Alunos, atribuição a instrutores e avaliações."), component: Page });
const SCHOOL = "e1";
const TODAY = "2026-12-08";

function Page() {
  const { repo, update } = useDemo();
  const [q, setQ] = useState(""); const [instr, setInstr] = useState("todos"); const [cat, setCat] = useState("todas"); const [open, setOpen] = useState<string | null>(null);
  const instructors = repo.users("instrutor", SCHOOL);
  const list = repo.users("aluno", SCHOOL).filter((s) => s.name.toLowerCase().includes(q.toLowerCase()))
    .filter((s) => instr === "todos" || repo.currentLink(s.id)?.instructorId === instr).filter((s) => cat === "todas" || s.category === cat);

  const reassign = (studentId: string, instructorId: string) => {
    update((st) => ({ ...st, instructorLinks: [...st.instructorLinks.map((l) => (l.studentId === studentId && !l.to ? { ...l, to: TODAY, reason: "Reafetação pela escola (demo)" } : l)),
      { id: `l-local-${st.instructorLinks.length + 1}`, studentId, instructorId, from: TODAY }] }));
    toast.success("Reafetação registada localmente. Vendas anteriores mantêm a sua atribuição.");
  };
  const sel = open ? repo.userById(open) : undefined;
  return (
    <AppShell role="escola" title="Alunos" description="Atribuição e reafetação demonstrativas (estado local).">
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px_160px]">
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar alunos" placeholder="Pesquisar aluno…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={instr} onValueChange={setInstr}><SelectTrigger aria-label="Filtrar por instrutor"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os instrutores</SelectItem>{instructors.map((i) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select>
        <Select value={cat} onValueChange={setCat}><SelectTrigger aria-label="Filtrar por categoria"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas</SelectItem><SelectItem value="A">Cat. A</SelectItem><SelectItem value="B">Cat. B</SelectItem><SelectItem value="C">Cat. C</SelectItem></SelectContent></Select>
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="Nenhum aluno corresponde aos filtros" /> : (
        <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Aluno</TableHead><TableHead>Cat.</TableHead><TableHead>Instrutor atual</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{list.map((s) => (
            <TableRow key={s.id}><TableCell className="font-medium">{s.name}</TableCell><TableCell>{s.category}</TableCell>
              <TableCell><Select value={repo.currentLink(s.id)?.instructorId ?? ""} onValueChange={(v) => reassign(s.id, v)}><SelectTrigger className="w-44" aria-label={`Instrutor de ${s.name}`}><SelectValue placeholder="Sem instrutor" /></SelectTrigger><SelectContent>{instructors.map((i) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setOpen(s.id)}>Avaliações</Button></TableCell></TableRow>))}</TableBody></Table></div>)}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{sel?.name}</DialogTitle><DialogDescription>Progresso e avaliações (fictícios).</DialogDescription></DialogHeader>
          {open && <div className="space-y-6"><StudentProgress studentId={open} /><EvaluationList studentId={open} /></div>}</DialogContent>
      </Dialog>
    </AppShell>
  );
}
