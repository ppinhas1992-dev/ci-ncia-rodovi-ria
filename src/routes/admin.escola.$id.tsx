import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CalendarCheck, ClipboardCheck, Euro, GraduationCap, Users } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Section, StatCard, StatusPill } from "@/components/app/ui-kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { summarize } from "@/services/admin";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/escola/$id")({
  head: () => pageHead("Ficha de escola", "Indicadores agregados da escola (demo)."),
  component: Page,
  notFoundComponent: () => <p className="p-8">Escola não encontrada.</p>,
});

function Page() {
  const { id } = Route.useParams(); const { repo } = useDemo();
  const school = repo.schoolById(id);
  if (!school) return <AppShell role="admin" title="Escola não encontrada"><Link to="/admin/escolas" className="text-primary underline">Voltar às escolas</Link></AppShell>;
  const instructors = repo.users("instrutor", id); const students = repo.users("aluno", id);
  const ids = new Set(students.map((s) => s.id));
  const lessons = students.flatMap((s) => repo.lessonsFor({ studentId: s.id }));
  const evals = students.flatMap((s) => repo.evaluationsFor(s.id));
  const t = summarize(repo.sales().filter((s) => ids.has(s.studentId)));
  return (
    <AppShell role="admin" title={school.name} description={`${school.city} · dados fictícios agregados`} actions={<Link to="/admin/escolas" className="inline-flex items-center gap-1 text-sm text-primary"><ArrowLeft className="h-4 w-4" />Escolas</Link>}>
      <div className="mb-4">{school.active === false ? <StatusPill tone="muted">Inativa — histórico preservado</StatusPill> : <StatusPill tone="ok">Ativa</StatusPill>}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Instrutores" value={instructors.length} icon={GraduationCap} /><StatCard label="Alunos" value={students.length} icon={Users} />
        <StatCard label="Aulas realizadas" value={lessons.filter((l) => l.status === "realizada").length} icon={CalendarCheck} />
        <StatCard label="Avaliações" value={evals.length} icon={ClipboardCheck} />
        <StatCard label="Valor bruto de vendas" value={euro(t.grossCents)} hint={`${t.count} venda(s)`} icon={Euro} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Instrutores">{instructors.length ? <ul className="divide-y">{instructors.map((i) => <li key={i.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span className="min-w-0 truncate font-medium">{i.name}</span><span className="shrink-0 text-muted-foreground">{repo.studentsOfInstructor(i.id).length} aluno(s) atuais</span></li>)}</ul> : <p className="text-sm text-muted-foreground">Sem instrutores associados.</p>}</Section>
        <Section title="Alunos">{students.length ? <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Aluno</TableHead><TableHead>Cat.</TableHead><TableHead>Instrutor atual</TableHead><TableHead>Avaliações</TableHead></TableRow></TableHeader>
          <TableBody>{students.map((s) => <TableRow key={s.id}><TableCell className="font-medium">{s.name}</TableCell><TableCell>{s.category ?? "—"}</TableCell><TableCell>{repo.currentInstructor(s.id)?.name ?? "—"}</TableCell><TableCell>{repo.evaluationsFor(s.id).length}</TableCell></TableRow>)}</TableBody></Table></div> : <p className="text-sm text-muted-foreground">Sem alunos associados.</p>}</Section>
      </div>
    </AppShell>
  );
}
