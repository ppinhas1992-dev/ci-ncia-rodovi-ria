import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, GraduationCap, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { MiniBars, ScoreBar, Section, StatCard } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/escola/painel")({ head: () => pageHead("Painel da escola", "Indicadores agregados da escola."), component: Page });
const SCHOOL = "e1";

function Page() {
  const { repo } = useDemo();
  const students = repo.users("aluno", SCHOOL); const instructors = repo.users("instrutor", SCHOOL);
  const evals = students.flatMap((s) => repo.evaluationsFor(s.id));
  const avg = evals.length ? (evals.reduce((a, e) => a + e.overall, 0) / evals.length).toFixed(1) : "—";
  const compAvg = repo.competencies().map((c) => { const v = students.map((s) => repo.latestScores(s.id)[c.id]).filter((x): x is number => x !== undefined); return { c, v: v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0 }; });
  return (
    <AppShell role="escola" title={repo.schoolById(SCHOOL)?.name ?? "Escola"} description="Indicadores agregados fictícios.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Alunos" value={students.length} icon={Users} /><StatCard label="Instrutores" value={instructors.length} icon={GraduationCap} />
        <StatCard label="Avaliações" value={evals.length} icon={ClipboardCheck} /><StatCard label="Média global" value={`${avg} / 5`} icon={TrendingUp} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Média por competência (última avaliação)"><div className="space-y-3">{compAvg.map(({ c, v }) => <ScoreBar key={c.id} label={c.name} value={v} />)}</div></Section>
        <Section title="Alunos por instrutor" action={<Button asChild size="sm" variant="outline"><Link to="/escola/alunos">Gerir atribuições</Link></Button>}>
          <MiniBars data={instructors.map((i) => ({ label: i.name.split(" ")[0] ?? i.name, value: repo.studentsOfInstructor(i.id).length }))} />
        </Section>
      </div>
    </AppShell>
  );
}
