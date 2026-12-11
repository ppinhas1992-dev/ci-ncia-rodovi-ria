import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CalendarCheck, CalendarClock, ClipboardCheck, Download, GraduationCap, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag, MiniBars, ScoreBar, Section, StatCard } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";
import { CATEGORY_KEYS, filterSearch, oneOf, withParam } from "@/services/url-filters";

export const Route = createFileRoute("/escola/painel")({ validateSearch: filterSearch, head: () => pageHead("Painel da escola", "Indicadores agregados da escola."), component: Page });
const SCHOOL = "e1";
/** Local calendar date (YYYY-MM-DD), computed client-side only to avoid SSR/timezone mismatch. */
const localToday = () => new Date().toLocaleDateString("sv-SE");
const PERIODS: Record<string, { label: string; days?: number }> = { todos: { label: "Todo o período" }, "90": { label: "Últimos 90 dias", days: 90 }, "30": { label: "Últimos 30 dias", days: 30 } };

function Page() {
  const { repo, state } = useDemo();
  const sp = Route.useSearch(); const nav = Route.useNavigate();
  const period = oneOf(sp.periodo, Object.keys(PERIODS), "todos"); const cat = oneOf(sp.categoria, CATEGORY_KEYS, "todas");
  const setPeriod = (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "periodo", v, "todos") });
  const setCat = (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "categoria", v, "todas") });
  const [TODAY, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);
  const days = PERIODS[period]?.days;
  const since = days && TODAY ? (() => { const d = new Date(`${TODAY}T12:00`); d.setDate(d.getDate() - days); return d.toLocaleDateString("sv-SE"); })() : "";
  const inPeriod = (d: string) => !since || d.slice(0, 10) >= since;
  const students = repo.users("aluno", SCHOOL).filter((s) => cat === "todas" || s.category === cat);
  const instructors = repo.users("instrutor", SCHOOL);
  const ids = new Set(students.map((s) => s.id));
  const lessons = students.flatMap((s) => repo.lessonsFor({ studentId: s.id }));
  const scheduled = lessons.filter((l) => l.status === "agendada" && !!TODAY && l.date.slice(0, 10) >= TODAY);
  const done = lessons.filter((l) => l.status === "realizada" && inPeriod(l.date));
  const evals = students.flatMap((s) => repo.evaluationsFor(s.id)).filter((e) => inPeriod(e.date));
  const pending = done.filter((l) => !repo.evaluationsFor(l.studentId).some((e) => e.lessonId === l.id));
  const practices = state.practices.filter((p) => ids.has(p.studentId) && p.status === "validada").length;
  const comp = repo.competencies().map((c) => { const v = evals.map((e) => e.scores[c.id]).filter((x): x is number => x !== undefined); return { c, n: v.length, avg: v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0 }; });
  const hard = comp.filter((x) => x.n > 0).sort((a, b) => a.avg - b.avg).slice(0, 3);
  const months = [...new Set(evals.map((e) => e.date.slice(0, 7)))].sort();
  const trend = months.map((m) => { const es = evals.filter((e) => e.date.startsWith(m)); return { label: m.slice(5) + "/" + m.slice(2, 4), value: Math.round((es.reduce((a, e) => a + e.overall, 0) / es.length) * 10) / 10 }; });
  const small = evals.length < 5;

  const exportCsv = () => {
    const rows = [["competencia", "periodo", "categoria", "n_avaliacoes", "media_0_5"], ...comp.map((x) => [x.c.name, PERIODS[period]?.label ?? "", cat, String(x.n), x.n ? String(x.avg) : ""])];
    const csv = "# Dados fictícios agregados — protótipo demonstrativo, sem dados pessoais nem localização\n" + rows.map((r) => r.map((v) => `"${v.replaceAll('"', '""')}"`).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `relatorio-pedagogico-demo-${period}-${cat}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <AppShell role="escola" title={repo.schoolById(SCHOOL)?.name ?? "Escola"} description="Supervisão pedagógica com dados fictícios do protótipo e registos locais.">
      <div className="mb-6 rounded-xl bg-sidebar p-5 text-sidebar-foreground sm:p-6">
        <div className="flex flex-wrap items-center gap-2"><DemoTag>Protótipo demonstrativo</DemoTag><span className="text-xs opacity-80">Indicadores calculados a partir dos dados fictícios e do estado local deste navegador.</span></div>
        <h2 className="mt-3 text-xl font-semibold sm:text-2xl">Visão pedagógica da escola</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[200px_160px_auto] sm:items-center">
          <Select value={period} onValueChange={setPeriod}><SelectTrigger aria-label="Período" className="bg-background text-foreground"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(PERIODS).map(([k, p]) => <SelectItem key={k} value={k}>{p.label}</SelectItem>)}</SelectContent></Select>
          <Select value={cat} onValueChange={setCat}><SelectTrigger aria-label="Categoria" className="bg-background text-foreground"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas as categorias</SelectItem><SelectItem value="A">Cat. A</SelectItem><SelectItem value="B">Cat. B</SelectItem><SelectItem value="C">Cat. C</SelectItem></SelectContent></Select>
          <Button variant="secondary" onClick={exportCsv} className="sm:justify-self-end"><Download />Exportar CSV agregado</Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Alunos ativos" value={students.length} icon={Users} /><StatCard label="Instrutores" value={instructors.length} icon={GraduationCap} />
        <StatCard label="Aulas agendadas" value={scheduled.length} icon={CalendarClock} hint={TODAY ? `a partir de hoje (${TODAY.split("-").reverse().join("/")})` : "a calcular…"} />
        <StatCard label="Aulas realizadas" value={done.length} icon={CalendarCheck} hint="no período" />
        <StatCard label="Avaliações validadas" value={evals.length} icon={ClipboardCheck} hint={`${practices} percurso(s) prático(s) validados localmente`} />
        <StatCard label="Avaliações pendentes" value={pending.length} icon={AlertTriangle} hint="aulas realizadas sem avaliação" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Competências por média (avaliações do período)">
          {evals.length === 0 ? <p className="text-sm text-muted-foreground">Sem dados: sem avaliações no período e categoria selecionados — dados em falta.</p> :
            <div className="space-y-3">{comp.map(({ c, avg, n }) => n ? <ScoreBar key={c.id} label={`${c.name} (n=${n})`} value={avg} /> : <p key={c.id} className="text-sm text-muted-foreground">{c.name}: sem dados</p>)}</div>}
          {small && evals.length > 0 && <p className="mt-3 text-xs text-muted-foreground">Amostra pequena ({evals.length} avaliações): indicativo apenas, não serve para conclusões sobre alunos ou instrutores.</p>}
        </Section>
        <Section title="Média global por mês">
          {trend.length < 2 ? <p className="text-sm text-muted-foreground">Dados insuficientes para mostrar evolução temporal.</p> : <MiniBars data={trend} />}
        </Section>
        <Section title="Próximos passos sugeridos">
          <ul className="space-y-2 text-sm">
            {pending.length > 0 && <li>• {pending.length} aula(s) realizada(s) aguardam avaliação do instrutor.</li>}
            {hard.length > 0 && <li>• Reforçar em grupo: {hard.map((h) => h.c.name).join(", ")} (médias mais baixas da amostra).</li>}
            {scheduled.length > 0 && <li>• {scheduled.length} aula(s) agendada(s) a acompanhar.</li>}
            {!pending.length && !hard.length && !scheduled.length && <li className="text-muted-foreground">Sem ações pendentes no filtro atual.</li>}
          </ul>
        </Section>
        <Section title="Alunos por instrutor" action={<Button asChild size="sm" variant="outline"><Link to="/escola/alunos">Gerir atribuições</Link></Button>}>
          <MiniBars data={instructors.map((i) => ({ label: i.name.split(" ")[0] ?? i.name, value: repo.studentsOfInstructor(i.id).filter((s) => ids.has(s.id)).length }))} />
        </Section>
      </div>
    </AppShell>
  );
}
