import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/instrutor/alunos")({ head: () => pageHead("Alunos", "Lista de alunos do instrutor."), component: Page });

function Page() {
  const { repo } = useDemo(); const [q, setQ] = useState("");
  const list = repo.studentsOfInstructor("i1").filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <AppShell role="instrutor" title="Alunos" description="Alunos fictícios com vínculo pedagógico atual.">
      <div className="relative mb-4 max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar alunos" placeholder="Pesquisar aluno…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {list.length === 0 ? <EmptyState icon={Users} title="Nenhum aluno encontrado" /> : (
        <div className="rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Aluno</TableHead><TableHead>Categoria</TableHead><TableHead className="hidden sm:table-cell">Avaliações</TableHead><TableHead>Última nota</TableHead></TableRow></TableHeader>
          <TableBody>{list.map((s) => { const ev = repo.evaluationsFor(s.id); const last = ev[ev.length - 1]; return (
            <TableRow key={s.id}><TableCell><Link to="/instrutor/aluno/$id" params={{ id: s.id }} className="font-medium text-primary underline-offset-4 hover:underline">{s.name}</Link></TableCell><TableCell>{s.category}</TableCell><TableCell className="hidden sm:table-cell">{ev.length}</TableCell>
              <TableCell>{last ? <StatusPill tone="info">{last.overall}/5</StatusPill> : <StatusPill tone="muted">—</StatusPill>}</TableCell></TableRow>); })}</TableBody></Table></div>)}
    </AppShell>
  );
}
