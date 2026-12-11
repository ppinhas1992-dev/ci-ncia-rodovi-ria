import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRightLeft, ClipboardCheck } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { EvaluationList, LessonTable, StudentProgress } from "@/components/app/student-views";
import { InstructorPlan } from "@/components/app/plan-views";
import { DemoTag, Section } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { users } from "@/data/mock";
import { useDemo } from "@/services/demo-store";
import { fmtDate } from "@/services/repository";
import { pageHead } from "@/lib/seo";
import { PracticeDiagram } from "@/components/app/practice-session";
import { practicePoints } from "@/services/practice";
import { toast } from "sonner";

export const Route = createFileRoute("/instrutor/aluno/$id")({
  loader: ({ params }) => { const u = users.find((x) => x.id === params.id && x.role === "aluno"); if (!u) throw notFound(); return { name: u.name }; },
  head: ({ loaderData }) => pageHead(loaderData ? `Ficha de ${loaderData.name}` : "Ficha do aluno", "Ficha pedagógica do aluno."),
  notFoundComponent: () => <div className="p-10 text-center">Aluno não encontrado. <Link to="/instrutor/alunos" className="underline">Voltar</Link></div>,
  errorComponent: () => <div className="p-10 text-center">Não foi possível abrir a ficha.</div>,
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const { repo, state } = useDemo();
  const s = repo.userById(id);
  const last = repo.evaluationsFor(id).at(-1);
  const scores = repo.latestScores(id);
  const focus = repo.competencies().filter((c) => (scores[c.id] ?? 0) < 3);
  const next = repo.lessonsFor({ studentId: id, instructorId: "i1" }).find((l) => l.status === "agendada" && !state.practices.some((r) => r.lessonId === l.id && r.status === "validada"));
  return (
    <AppShell role="instrutor" title={s?.name ?? "Aluno"} description={`Ficha pedagógica · Categoria ${s?.category ?? "—"} · ${repo.schoolById(s?.schoolId)?.name ?? ""}`}
      actions={<><Button asChild variant="outline" size="sm"><Link to="/instrutor/alunos"><ArrowLeft />Alunos</Link></Button><Button asChild size="sm"><Link to="/instrutor/avaliacao" search={{ aluno: id }}><ClipboardCheck />Avaliar aula</Link></Button></>}>
      <div className="mb-5 rounded-2xl bg-primary p-6 text-primary-foreground"><p className="text-xs uppercase tracking-widest opacity-75">Plano pedagógico · dados fictícios</p><h2 className="mt-2 text-xl font-semibold">Objetivo da próxima aula</h2><p className="mt-2">{last?.nextPlan || "Definir objetivos com o aluno."}</p><p className="mt-3 text-sm opacity-80">A consolidar: {focus.map((c) => c.name).join(" · ") || "Reforçar a autonomia."}</p>{next && <Button asChild variant="secondary" className="mt-4"><Link to="/instrutor/avaliacao" search={{ aluno: id, aula: next.id }}>Registar aula prática</Link></Button>}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Plano por competências" className="lg:col-span-2" action={<DemoTag>Local</DemoTag>}><InstructorPlan studentId={id} /></Section>
        <Section title="Progresso por competência"><StudentProgress studentId={id} /></Section>
        <Section title="Histórico de instrutores" action={<DemoTag>Ilustrativo</DemoTag>}>
          <ol className="space-y-2 text-sm">{repo.linkHistory(id).map((l) => (
            <li key={l.id} className="rounded-md border p-2.5"><p className="font-medium">{repo.userById(l.instructorId)?.name}{!l.to && " · atual"}</p><p className="text-xs text-muted-foreground">{fmtDate(l.from)} → {l.to ? fmtDate(l.to) : "presente"}{l.reason ? ` · ${l.reason}` : ""}</p></li>))}</ol>
          <p className="mt-3 text-xs text-muted-foreground">A mudança de instrutor não altera a atribuição comercial de vendas anteriores.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("Pedido de transferência ilustrativo — nenhum pedido foi enviado.")}><ArrowRightLeft />Pedir transferência (ilustrativo)</Button>
        </Section>
        <Section title="Percursos e registos locais"><p className="mb-3 text-xs text-muted-foreground">Apenas simulações guardadas neste navegador. Não são trajetos reais.</p>{!state.practices.some((r) => r.studentId === id) && <p className="text-sm">Ainda sem percursos simulados.</p>}{state.practices.filter((r) => r.studentId === id).map((r) => <div key={r.lessonId} className="mb-4 space-y-2"><p className="text-sm font-medium">{repo.lessonsFor({ studentId: id }).find((l) => l.id === r.lessonId)?.topic} · {r.status} · {repo.userById(r.instructorId)?.name}</p><PracticeDiagram record={r} /><ul>{r.events.map((e, i) => <li key={i} className="mt-2 text-sm">{practicePoints.find((p) => p.id === e.pointId)?.label} · {repo.competencies().find((c) => c.id === e.competencyId)?.name}: {e.note}</li>)}</ul>{r.status !== "validada" && <Button asChild variant="outline" size="sm"><Link to="/instrutor/avaliacao" search={{ aluno: id, aula: r.lessonId }}>Continuar registo</Link></Button>}</div>)}</Section>
        <Section title="Aulas"><LessonTable studentId={id} /></Section>
        <Section title="Avaliações"><EvaluationList studentId={id} /></Section>
      </div>
    </AppShell>
  );
}
