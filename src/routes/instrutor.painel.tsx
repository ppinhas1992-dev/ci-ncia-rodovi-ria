import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, ClipboardCheck, Users, Wallet, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Section, StatCard } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { euro, fmtDateTime } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/instrutor/painel")({ head: () => pageHead("Painel do instrutor", "Resumo de alunos, aulas e vendas."), component: Page });
const ME = "i1";

function Page() {
  const { repo, state } = useDemo();
  const students = repo.studentsOfInstructor(ME);
  const upcoming = repo.lessonsFor({ instructorId: ME }).filter((l) => l.status === "agendada");
  const pending = repo.salesAttributedTo(ME).filter((s) => s.commissionStatus !== "paga (exemplo)").reduce((a, s) => a + s.commissionCents, 0);
  const next = upcoming.find((l) => !state.practices.some((r) => r.lessonId === l.id));
  const awaiting = state.practices.filter((r) => r.instructorId === ME && r.status === "terminada");
  const avg = students.flatMap((s) => repo.evaluationsFor(s.id));
  return (
    <AppShell role="instrutor" title="Painel do instrutor" description={repo.schoolById(repo.userById(ME)?.schoolId)?.name} actions={<Button asChild><Link to="/instrutor/avaliacao" search={{}}><ClipboardCheck />Nova avaliação</Link></Button>}>
      <div className="mb-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8"><p className="text-xs uppercase tracking-widest opacity-75">Agenda pedagógica · demonstração</p><h2 className="mt-3 text-3xl font-semibold">Bom trabalho, {repo.userById(ME)?.name.split(" ")[0]}.</h2><p className="mt-2 opacity-80">Cada aula é um passo para uma condução mais segura.</p>{next ? <div className="mt-6"><p className="text-sm opacity-75">Próxima aula fictícia · {fmtDateTime(next.date)}</p><h3 className="mt-1 text-xl font-semibold">{repo.userById(next.studentId)?.name} · {next.topic}</h3><Button asChild variant="secondary" className="mt-4 h-12"><Link to="/instrutor/avaliacao" search={{ aluno: next.studentId, aula: next.id }}>Iniciar / registar aula<ArrowRight /></Link></Button></div> : <p className="mt-6">Consulte os registos na agenda.</p>}</div>
        <Section title="Avaliações pendentes"><p className="text-4xl font-semibold text-primary">{awaiting.length}</p><p className="mt-2 text-sm text-muted-foreground">Aulas simuladas terminadas por validar neste navegador.</p><ul className="mt-3 space-y-2">{awaiting.map((r) => <li key={r.lessonId}><Link to="/instrutor/avaliacao" search={{ aluno: r.studentId, aula: r.lessonId }} className="text-sm font-medium text-primary underline">Avaliar {repo.userById(r.studentId)?.name}</Link></li>)}</ul><Button asChild variant="outline" className="mt-4"><Link to="/instrutor/avaliacao" search={{}}>Avaliação avulsa</Link></Button></Section>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Média pedagógica" value={avg.length ? `${(avg.reduce((n, e) => n + e.overall, 0) / avg.length).toFixed(1)}/5` : "—"} icon={TrendingUp} />
        <StatCard label="Alunos atuais" value={students.length} icon={Users} />
        <StatCard label="Aulas agendadas" value={upcoming.length} icon={CalendarClock} />
        <StatCard label="Comissões por validar/pagar" value={euro(pending)} icon={Wallet} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Próximas aulas">
          <ul className="divide-y">{upcoming.map((l) => <li key={l.id} className="py-2.5 text-sm"><p className="font-medium">{fmtDateTime(l.date)}</p><p className="text-muted-foreground">{repo.userById(l.studentId)?.name} · {l.topic}</p><Button asChild size="sm" variant="outline" className="mt-2"><Link to="/instrutor/avaliacao" search={{ aluno: l.studentId, aula: l.id }}>{state.practices.find((r) => r.lessonId === l.id)?.status ?? "Registar aula"}</Link></Button></li>)}</ul>
        </Section>
        <Section title="Alunos" action={<Button asChild size="sm" variant="outline"><Link to="/instrutor/alunos">Ver todos</Link></Button>}>
          <ul className="divide-y">{students.map((s) => <li key={s.id}><Link to="/instrutor/aluno/$id" params={{ id: s.id }} className="flex justify-between py-2.5 text-sm hover:text-brand-accent"><span className="font-medium">{s.name}</span><span className="text-muted-foreground">Cat. {s.category}</span></Link></li>)}</ul>
        </Section>
      </div>
    </AppShell>
  );
}
