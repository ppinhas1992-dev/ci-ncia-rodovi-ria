import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StudentProgress } from "@/components/app/student-views";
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
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((s) => { const ev = repo.evaluationsFor(s.id); const last = ev.at(-1); return <article key={s.id} className="rounded-xl border bg-card p-5"><div className="mb-4 flex items-start justify-between gap-2"><div><Link to="/instrutor/aluno/$id" params={{ id: s.id }} className="text-lg font-semibold text-primary">{s.name}</Link><p className="text-xs text-muted-foreground">Categoria {s.category} · {ev.length} avaliações fictícias</p></div><StatusPill tone="info">{last ? `${last.overall}/5` : "Sem nota"}</StatusPill></div><StudentProgress studentId={s.id} /><p className="my-4 text-sm"><span className="text-muted-foreground">Próximo objetivo: </span>{last?.nextPlan || "Definir na próxima avaliação."}</p><div className="flex flex-wrap gap-2"><Button asChild size="sm"><Link to="/instrutor/aluno/$id" params={{ id: s.id }}>Abrir ficha</Link></Button><Button asChild variant="outline" size="sm"><Link to="/instrutor/avaliacao" search={{ aluno: s.id }}>Avaliar</Link></Button></div></article>; })}</div>)}
    </AppShell>
  );
}
