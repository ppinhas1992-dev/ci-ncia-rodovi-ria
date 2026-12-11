import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Building2, Euro, GraduationCap, Receipt, Users, Wallet } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { PERIOD_OPTS, Pick } from "@/components/app/admin-kit";
import { DemoTag, MiniBars, Section, StatCard } from "@/components/app/ui-kit";
import { navByRole } from "@/components/app/navigation";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { sinceDate, summarize } from "@/services/admin";
import { useLocalToday } from "@/hooks/use-local-today";
import { pageHead } from "@/lib/seo";
import { CATEGORY_KEYS, filterSearch, oneOf, withParam } from "@/services/url-filters";

export const Route = createFileRoute("/admin/painel")({ validateSearch: filterSearch, head: () => pageHead("Administração", "Painel global da plataforma."), component: Page });

function Page() {
  const { repo } = useDemo(); const today = useLocalToday();
  const sp = Route.useSearch(); const nav = Route.useNavigate();
  const period = oneOf(sp.periodo, PERIOD_OPTS.map(([k]) => k), "todos"); const school = oneOf(sp.escola, ["todas", ...repo.schools().map((e) => e.id)], "todas"); const cat = oneOf(sp.categoria, CATEGORY_KEYS, "todas");
  const setPeriod = (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "periodo", v, "todos") });
  const setSchool = (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "escola", v, "todas") });
  const setCat = (v: string) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "categoria", v, "todas") });
  const since = sinceDate(today, period === "todos" ? undefined : Number(period));
  const sales = repo.sales().filter((s) => (!since || s.date >= since)
    && (school === "todas" || repo.userById(s.studentId)?.schoolId === school)
    && (cat === "todas" || repo.contentById(s.contentId)?.category === cat));
  const t = summarize(sales);
  const people = (r: "aluno" | "instrutor") => repo.users(r).filter((u) => school === "todas" || u.schoolId === school).filter((u) => r !== "aluno" || cat === "todas" || u.category === cat);
  const months = [...new Set(sales.map((s) => s.date.slice(0, 7)))].sort();
  const top = repo.allContents().map((c) => ({ label: c.title.replace(/^Manual de Condução — /, "Manual "), value: sales.filter((s) => s.contentId === c.id).length })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value).slice(0, 5);
  return (
    <AppShell role="admin" title="Painel global" description="Indicadores calculados a partir dos dados fictícios e das alterações locais deste navegador.">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <Pick label="Período" value={period} onChange={setPeriod} options={PERIOD_OPTS} />
        <Pick label="Escola" value={school} onChange={setSchool} className="w-full sm:w-64" options={[["todas", "Todas as escolas"], ...repo.schools().map((e): [string, string] => [e.id, e.name])]} />
        <Pick label="Categoria" value={cat} onChange={setCat} options={[["todas", "Todas as categorias"], ["A", "Categoria A"], ["B", "Categoria B"], ["C", "Categoria C"]]} />
        <span className="text-xs text-muted-foreground">{today ? `Referência: hoje, ${new Date(`${today}T12:00`).toLocaleDateString("pt-PT")}` : "A calcular a data…"}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Escolas" value={repo.schools().length} hint={`${repo.schools().filter((e) => e.active === false).length} inativas`} icon={Building2} />
        <StatCard label="Instrutores" value={people("instrutor").length} icon={GraduationCap} />
        <StatCard label="Alunos" value={people("aluno").length} icon={Users} />
        <StatCard label="Conteúdos" value={repo.allContents().length} hint={`${repo.allContents().filter((c) => c.status === "rascunho").length} em rascunho`} icon={BookOpen} />
        <StatCard label="Vendas" value={t.count} hint={`${t.withCode} com código de instrutor`} icon={Receipt} />
        <StatCard label="Valor bruto de vendas" value={euro(t.grossCents)} hint="Não é receita líquida nem lucro" icon={Euro} />
        <StatCard label="Descontos concedidos" value="sem base" hint="Preço de tabela não é guardado na venda" icon={Wallet} />
        <StatCard label="Comissões (simuladas)" value={euro(t.pendente + t.validada + t.paga)} hint={`Pendentes ${euro(t.pendente)} · validadas ${euro(t.validada)} · pagas ${euro(t.paga)}`} icon={Wallet} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Vendas por mês" action={<DemoTag />}>{months.length ? <MiniBars data={months.map((m) => ({ label: `${m.slice(5)}/${m.slice(2, 4)}`, value: sales.filter((s) => s.date.startsWith(m)).length }))} /> : <p className="text-sm text-muted-foreground">Sem dados para estes filtros.</p>}</Section>
        <Section title="Conteúdos mais adquiridos" action={<DemoTag />}>{top.length ? <MiniBars data={top} /> : <p className="text-sm text-muted-foreground">Sem dados para estes filtros.</p>}<p className="mt-2 text-xs text-muted-foreground">Amostra de {t.count} venda(s) fictícia(s): não permite conclusões.</p></Section>
        <Section title="Tarefas de administração" className="lg:col-span-2"><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{navByRole.admin.slice(1).map((n) => <Link key={n.to} to={n.to} className="flex items-center gap-2 rounded-md border p-3 text-sm font-medium hover:border-brand-accent"><n.icon className="h-4 w-4 shrink-0 text-brand-accent" />{n.label}</Link>)}</div></Section>
      </div>
    </AppShell>
  );
}
