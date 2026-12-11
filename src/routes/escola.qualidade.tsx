import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/app-shell";
import { PERIOD_OPTS, Pick } from "@/components/app/admin-kit";
import { GROUP_OPTS, QualityReport } from "@/components/app/quality-report";
import { useDemo } from "@/services/demo-store";
import { useLocalToday } from "@/hooks/use-local-today";
import { sinceDate } from "@/services/admin";
import { filterSearch, oneOf, withParam } from "@/services/url-filters";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/escola/qualidade")({ validateSearch: filterSearch, head: () => pageHead("Qualidade pedagógica", "Relatório agregado da escola."), component: Page });
const SCHOOL = "e1";

function Page() {
  const { state, repo } = useDemo(); const today = useLocalToday();
  const sp = Route.useSearch(); const nav = Route.useNavigate();
  const period = oneOf(sp.periodo, PERIOD_OPTS.map(([k]) => k), "todos"); const group = oneOf(sp.grupo, GROUP_OPTS.map(([k]) => k), "fase");
  const since = sinceDate(today, period === "todos" ? undefined : Number(period));
  const evals = state.evaluations.filter((e) => repo.userById(e.studentId)?.schoolId === SCHOOL && (!since || e.date >= since));
  return (
    <AppShell role="escola" title="Qualidade pedagógica" description="Indicadores agregados desta escola, sem dados de outras escolas.">
      <div className="mb-4 flex flex-wrap gap-3">
        <Pick label="Período" value={period} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "periodo", v, "todos") })} options={PERIOD_OPTS} />
        <Pick label="Agrupar" value={group} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "grupo", v, "fase") })} options={GROUP_OPTS} />
      </div>
      <QualityReport evals={evals} group={group} label={`${repo.schoolById(SCHOOL)?.name ?? "Escola"} · ${PERIOD_OPTS.find(([k]) => k === period)?.[1]}`} />
    </AppShell>
  );
}
