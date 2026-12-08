import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CalendarClock, ClipboardCheck, GraduationCap, Library, PlayCircle, ShoppingBag, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { ScoreBar, Section, StatCard } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { fmtDateTime } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/painel")({ head: () => pageHead("Painel do aluno", "Próxima aula, evolução e atalhos."), component: Page });
const ME = "s1";

function Page() {
  const { repo } = useDemo();
  const me = repo.userById(ME);
  const next = repo.lessonsFor({ studentId: ME }).find((l) => l.status === "agendada");
  const evals = repo.evaluationsFor(ME);
  const scores = repo.latestScores(ME);
  const avg = evals.length ? (evals.reduce((a, e) => a + e.overall, 0) / evals.length).toFixed(1) : "—";
  const owned = repo.contents().filter((c) => repo.hasAccess(ME, c.id)).length;
  const shortcuts = [
    { to: "/aluno/biblioteca", label: "Biblioteca", icon: Library }, { to: "/aluno/videos", label: "Vídeos", icon: PlayCircle },
    { to: "/aluno/testes", label: "Testes de código", icon: GraduationCap }, { to: "/aluno/compras", label: "Compras", icon: ShoppingBag },
  ] as const;
  return (
    <AppShell role="aluno" title={`Olá, ${me?.name.split(" ")[0] ?? ""}`} description={`Categoria ${me?.category ?? "B"} · Instrutor atual: ${repo.currentInstructor(ME)?.name ?? "—"}`}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Aulas realizadas" value={repo.lessonsFor({ studentId: ME }).filter((l) => l.status === "realizada").length} icon={CalendarClock} />
        <StatCard label="Média das avaliações" value={`${avg} / 5`} icon={TrendingUp} />
        <StatCard label="Conteúdos com acesso" value={owned} icon={BookOpen} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Próxima aula">
          {next ? (<div className="space-y-2"><p className="text-lg font-semibold">{fmtDateTime(next.date)}</p><p className="text-sm text-muted-foreground">{next.topic} · {next.durationMin} min · {repo.userById(next.instructorId)?.name}</p><p className="text-xs text-muted-foreground">Marcação fictícia, sem calendário real.</p></div>)
            : <p className="text-sm text-muted-foreground">Sem aulas agendadas.</p>}
        </Section>
        <Section title="Evolução por competência" action={<Button asChild size="sm" variant="outline"><Link to="/aluno/historico">Ver detalhe</Link></Button>}>
          <div className="space-y-3">{repo.competencies().slice(0, 4).map((c) => <ScoreBar key={c.id} label={c.name} value={scores[c.id] ?? 0} />)}</div>
        </Section>
      </div>
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Atalhos</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shortcuts.map((s) => <Link key={s.to} to={s.to} className="flex flex-col items-center gap-2 rounded-lg border bg-card p-4 text-sm font-medium hover:border-brand-accent"><s.icon className="h-6 w-6 text-brand-accent" />{s.label}</Link>)}
      </div>
      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><ClipboardCheck className="h-4 w-4" />Todos os valores e aulas deste painel são fictícios.</p>
    </AppShell>
  );
}
