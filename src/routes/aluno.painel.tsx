import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Circle, GraduationCap, Library, PlayCircle, ShoppingBag, Target, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { ContentCover } from "@/components/app/content-cover";
import { DemoTag, ScoreBar, Section } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { useLocalProgress } from "@/services/local-progress";
import { fmtDateTime } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/painel")({ head: () => pageHead("Painel do aluno", "Próxima aula, evolução e atalhos."), component: Page });
const ME = "s1";
const goals = [{ t: "Ler 5 páginas de um manual", done: true }, { t: "Responder a um teste de código", done: false }, { t: "Rever a competência mais fraca", done: false }];

function Page() {
  const { repo } = useDemo();
  const [local] = useLocalProgress();
  const me = repo.userById(ME);
  const lessons = repo.lessonsFor({ studentId: ME });
  const next = lessons.find((l) => l.status === "agendada");
  const evals = repo.evaluationsFor(ME);
  const scores = repo.latestScores(ME);
  const avg = evals.length ? (evals.reduce((a, e) => a + e.overall, 0) / evals.length).toFixed(1) : "—";
  const ownedList = repo.contents().filter((c) => repo.hasAccess(ME, c.id));
  const localItem = local.lastId ? repo.contentById(local.lastId) : undefined;
  const cont = localItem ?? ownedList.find((c) => c.type === "manual") ?? ownedList[0];
  const isLocal = !!localItem;
  const pct = cont?.type === "manual" && cont.pages ? (isLocal ? Math.round((((local.pages[cont.id] ?? 0) + 1) / cont.pages) * 100) : 40) : 40;
  const comps = repo.competencies();
  const overallPct = comps.length ? Math.round((comps.reduce((a, c) => a + (scores[c.id] ?? 0), 0) / (comps.length * 5)) * 100) : 0;
  const doneGoals = goals.filter((g) => g.done).length;
  const shortcuts = [
    { to: "/aluno/biblioteca", label: "Biblioteca", icon: Library }, { to: "/aluno/videos", label: "Vídeos", icon: PlayCircle },
    { to: "/aluno/testes", label: "Testes de código", icon: GraduationCap }, { to: "/aluno/compras", label: "Compras", icon: ShoppingBag },
  ] as const;
  return (
    <AppShell role="aluno" title={`Olá, ${me?.name.split(" ")[0] ?? ""} 👋`} description={`Categoria ${me?.category ?? "B"} · Instrutor atual: ${repo.currentInstructor(ME)?.name ?? "—"}`}>
      {cont && (
        <section className="relative overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground sm:p-7">
          <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-accent/30 blur-2xl" />
          <div className="relative grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center">
            <ContentCover title={cont.title} category={cont.category} type={cont.type} className="w-28 sm:w-full" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Continuar a estudar · {isLocal ? "último aberto neste navegador" : "exemplo demo"}</p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">{cont.title}</h2>
              <p className="mt-1 text-sm opacity-80">{cont.type === "manual" ? `${cont.pages} páginas de amostra` : `${cont.durationMin} min · vídeo ilustrativo`}</p>
              <div className="mt-4 max-w-md"><div className="mb-1 flex justify-between text-xs"><span>Progresso {isLocal ? "(uso local)" : "(fictício)"}</span><span>{pct}%</span></div>
                <div className="h-2 rounded-full bg-primary-foreground/20"><div className="h-full rounded-full bg-success" style={{ width: `${pct}%` }} /></div></div>
              <Button asChild variant="secondary" className="mt-5">{cont.type === "manual" ? <Link to="/aluno/leitor/$id" params={{ id: cont.id }}>Continuar leitura<ArrowRight /></Link> : <Link to="/aluno/videos">Ver vídeo<ArrowRight /></Link>}</Button>
            </div>
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Section title="Objetivos de hoje" action={<DemoTag />}>
          <div className="mb-3 flex items-center gap-3"><Target className="h-8 w-8 text-brand-accent" /><div><p className="text-2xl font-bold">{doneGoals}/{goals.length}</p><p className="text-xs text-muted-foreground">objetivos concluídos</p></div></div>
          <ul className="space-y-2">{goals.map((g) => <li key={g.t} className="flex items-center gap-2 text-sm">{g.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}<span className={g.done ? "text-muted-foreground line-through" : ""}>{g.t}</span></li>)}</ul>
        </Section>
        <Section title="Próxima aula" action={<DemoTag />}>
          {next ? (<div className="flex gap-4"><div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-soft text-primary"><CalendarClock className="h-6 w-6" /></div>
            <div className="min-w-0"><p className="font-semibold">{fmtDateTime(next.date)}</p><p className="text-sm text-muted-foreground">{next.topic}</p><p className="text-sm text-muted-foreground">{next.durationMin} min · {repo.userById(next.instructorId)?.name}</p></div></div>)
            : <p className="text-sm text-muted-foreground">Sem aulas agendadas.</p>}
          <p className="mt-3 text-xs text-muted-foreground">Marcação fictícia, sem calendário real.</p>
        </Section>
        <Section title="Resumo" action={<DemoTag />}>
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 rounded-full" style={{ background: `conic-gradient(var(--success) ${overallPct * 3.6}deg, var(--muted) 0)` }}>
              <div className="absolute inset-2 flex items-center justify-center rounded-full bg-card text-lg font-bold">{overallPct}%</div></div>
            <div className="space-y-1 text-sm"><p><TrendingUp className="mr-1 inline h-4 w-4 text-brand-accent" />Média {avg} / 5</p><p><CalendarClock className="mr-1 inline h-4 w-4 text-brand-accent" />{lessons.filter((l) => l.status === "realizada").length} aulas realizadas</p><p><BookOpen className="mr-1 inline h-4 w-4 text-brand-accent" />{ownedList.length} conteúdos com acesso</p></div>
          </div>
        </Section>
      </div>

      <Section className="mt-4" title="Progresso por competência" action={<Button asChild size="sm" variant="outline"><Link to="/aluno/historico">Ver detalhe</Link></Button>}>
        <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">{comps.map((c) => <ScoreBar key={c.id} label={c.name} value={scores[c.id] ?? 0} />)}</div>
      </Section>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Atalhos</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shortcuts.map((s) => <Link key={s.to} to={s.to} className="group flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium transition hover:border-brand-accent hover:shadow-sm"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary group-hover:bg-primary group-hover:text-primary-foreground"><s.icon className="h-5 w-5" /></span>{s.label}</Link>)}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Aulas, objetivos e avaliações são fictícios. O "último aberto" e o progresso de leitura ficam apenas neste navegador.</p>
    </AppShell>
  );
}
