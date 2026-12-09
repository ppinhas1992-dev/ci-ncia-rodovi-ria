import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Search, Unlock } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { ContentCover } from "@/components/app/content-cover";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/services/demo-store";
import { useLocalProgress } from "@/services/local-progress";
import { euro } from "@/services/repository";
import type { Content } from "@/domain/types";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/biblioteca")({ head: () => pageHead("Biblioteca", "Manuais das categorias A, B e C (amostras)."), component: Page });
const ME = "s1";

function Page() {
  const { repo } = useDemo();
  const [local, clear] = useLocalProgress();
  const [q, setQ] = useState(""); const [cat, setCat] = useState("todas"); const [acc, setAcc] = useState("todos");
  const items = repo.contents().filter((c) => c.type === "manual")
    .filter((c) => c.title.toLowerCase().includes(q.toLowerCase()))
    .filter((c) => cat === "todas" || c.category === cat)
    .filter((c) => acc === "todos" || (acc === "adquirido") === repo.hasAccess(ME, c.id));
  const owned = items.filter((c) => repo.hasAccess(ME, c.id));
  const locked = items.filter((c) => !repo.hasAccess(ME, c.id));
  const started = items.filter((c) => local.pages[c.id] !== undefined);
  const pct = (c: Content) => local.pages[c.id] !== undefined && c.pages ? Math.round(((local.pages[c.id]! + 1) / c.pages) * 100) : undefined;

  const Tile = ({ c }: { c: Content }) => { const ok = repo.hasAccess(ME, c.id); return (
    <div className="flex w-40 shrink-0 snap-start flex-col sm:w-44">
      <Link to="/aluno/leitor/$id" params={{ id: c.id }} className="block rounded-lg transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2"><ContentCover title={c.title} category={c.category} type="manual" locked={!ok} progress={pct(c)} /></Link>
      <div className="mt-2 flex items-center gap-1">{ok ? <StatusPill tone="ok"><Unlock className="mr-1 h-3 w-3" />Adquirido</StatusPill> : <StatusPill tone="muted"><Lock className="mr-1 h-3 w-3" />Bloqueado</StatusPill>}</div>
      <p className="mt-1 line-clamp-2 text-sm font-medium">{c.title}</p>
      <p className="text-xs text-muted-foreground">{c.pages} pág. de amostra</p>
      <div className="mt-2 flex gap-1.5">
        <Button asChild size="sm" className="flex-1"><Link to="/aluno/leitor/$id" params={{ id: c.id }}>{ok ? "Abrir" : "Pré-visualizar"}</Link></Button>
        {!ok && <Button asChild size="sm" variant="outline"><Link to="/aluno/compras" search={{ item: c.id }}>{euro(repo.catalogItem(c.id)?.priceCents ?? 0)}</Link></Button>}
      </div>
    </div>); };
  const Row = ({ title, list, note }: { title: string; list: Content[]; note?: string }) => list.length === 0 ? null : (
    <section className="mb-8"><div className="mb-3 flex items-baseline gap-2"><h2 className="text-lg font-bold">{title}</h2>{note && <span className="text-xs text-muted-foreground">{note}</span>}</div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">{list.map((c) => <Tile key={c.id} c={c} />)}</div></section>);

  return (
    <AppShell role="aluno" title="Biblioteca" description="Manuais de estudo. As páginas mostradas são amostras originais de demonstração.">
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_160px_160px]">
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar manuais" placeholder="Pesquisar manuais…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={cat} onValueChange={setCat}><SelectTrigger aria-label="Categoria"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas as categorias</SelectItem><SelectItem value="A">Categoria A</SelectItem><SelectItem value="B">Categoria B</SelectItem><SelectItem value="C">Categoria C</SelectItem></SelectContent></Select>
        <Select value={acc} onValueChange={setAcc}><SelectTrigger aria-label="Acesso"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos</SelectItem><SelectItem value="adquirido">Adquiridos</SelectItem><SelectItem value="bloqueado">Bloqueados</SelectItem></SelectContent></Select>
      </div>
      {items.length === 0 ? <EmptyState icon={Search} title="Nenhum manual encontrado" text="Ajuste a pesquisa ou os filtros." action={<Button variant="outline" onClick={() => { setQ(""); setCat("todas"); setAcc("todos"); }}>Limpar filtros</Button>} /> : (<>
        <Row title="Continuar a estudar" list={started} note="progresso guardado apenas neste navegador" />
        <Row title="Os meus conteúdos" list={owned} />
        <Row title="Descobrir" list={locked} note="preços fictícios · compra simulada" />
        {started.length > 0 && <Button variant="ghost" size="sm" onClick={clear}>Apagar progresso local</Button>}
      </>)}
    </AppShell>
  );
}
