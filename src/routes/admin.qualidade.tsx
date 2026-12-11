import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/app-shell";
import { PERIOD_OPTS, Pick } from "@/components/app/admin-kit";
import { GROUP_OPTS, QualityReport } from "@/components/app/quality-report";
import { useDemo } from "@/services/demo-store";
import { useLocalToday } from "@/hooks/use-local-today";
import { sinceDate } from "@/services/admin";
import { filterSearch, oneOf, withParam } from "@/services/url-filters";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/qualidade")({ validateSearch: filterSearch, head: () => pageHead("Qualidade pedagógica", "Relatório agregado global."), component: Page });


function Page() {
  const { state, repo } = useDemo(); const today = useLocalToday();
  const sp = Route.useSearch(); const nav = Route.useNavigate();
  const period = oneOf(sp.periodo, PERIOD_OPTS.map(([k]) => k), "todos"); const school = oneOf(sp.escola, ["todas", ...repo.schools().map((e) => e.id)], "todas"); const group = oneOf(sp.grupo, GROUP_OPTS.map(([k]) => k), "fase");
  const since = sinceDate(today, period === "todos" ? undefined : Number(period));
  const evals = state.evaluations.filter((e) => (school === "todas" || repo.userById(e.studentId)?.schoolId === school) && (!since || e.date >= since));
  return (
    <AppShell role="admin" title="Qualidade pedagógica" description="Indicadores agregados por escola, sem rankings.">
      <div className="mb-4 flex flex-wrap gap-3">
        <Pick label="Período" value={period} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "periodo", v, "todos") })} options={PERIOD_OPTS} />
        <Pick label="Escola" value={school} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "escola", v, "todas") })} options={[["todas", "Todas as escolas"], ...repo.schools().map((e): [string, string] => [e.id, e.name])]} />
        <Pick label="Agrupar" value={group} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "grupo", v, "fase") })} options={GROUP_OPTS} />
      </div>
      <QualityReport evals={evals} group={group} label={`${school === "todas" ? "Todas as escolas" : repo.schoolById(school)?.name ?? ""} · ${PERIOD_OPTS.find(([k]) => k === period)?.[1]}`} />
    </AppShell>
  );
}
