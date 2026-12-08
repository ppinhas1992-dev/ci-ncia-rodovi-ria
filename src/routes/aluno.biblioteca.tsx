import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Lock, Search, Unlock } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/biblioteca")({ head: () => pageHead("Biblioteca", "Manuais das categorias A, B e C (amostras)."), component: Page });
const ME = "s1";

function Page() {
  const { repo } = useDemo();
  const [q, setQ] = useState(""); const [cat, setCat] = useState("todas"); const [acc, setAcc] = useState("todos");
  const items = repo.contents().filter((c) => c.type === "manual")
    .filter((c) => c.title.toLowerCase().includes(q.toLowerCase()))
    .filter((c) => cat === "todas" || c.category === cat)
    .filter((c) => acc === "todos" || (acc === "adquirido") === repo.hasAccess(ME, c.id));
  return (
    <AppShell role="aluno" title="Biblioteca" description="Manuais de estudo. As páginas mostradas são amostras originais de demonstração.">
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_160px_160px]">
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar manuais" placeholder="Pesquisar manuais…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={cat} onValueChange={setCat}><SelectTrigger aria-label="Categoria"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas as categorias</SelectItem><SelectItem value="A">Categoria A</SelectItem><SelectItem value="B">Categoria B</SelectItem><SelectItem value="C">Categoria C</SelectItem></SelectContent></Select>
        <Select value={acc} onValueChange={setAcc}><SelectTrigger aria-label="Acesso"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos</SelectItem><SelectItem value="adquirido">Adquiridos</SelectItem><SelectItem value="bloqueado">Bloqueados</SelectItem></SelectContent></Select>
      </div>
      {items.length === 0 ? <EmptyState icon={Search} title="Nenhum manual encontrado" text="Ajuste a pesquisa ou os filtros." action={<Button variant="outline" onClick={() => { setQ(""); setCat("todas"); setAcc("todos"); }}>Limpar filtros</Button>} /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => { const owned = repo.hasAccess(ME, c.id); const price = repo.catalogItem(c.id)?.priceCents ?? 0; return (
            <Card key={c.id} className="flex flex-col"><div className="flex h-28 items-center justify-center rounded-t-xl bg-primary text-primary-foreground"><BookOpen className="h-8 w-8" /><span className="ml-2 text-2xl font-bold">{c.category}</span></div>
              <CardContent className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-center gap-2">{owned ? <StatusPill tone="ok"><Unlock className="mr-1 h-3 w-3" />Adquirido</StatusPill> : <StatusPill tone="muted"><Lock className="mr-1 h-3 w-3" />Bloqueado</StatusPill>}<span className="text-xs text-muted-foreground">{c.pages} pág. de amostra</span></div>
                <h3 className="font-semibold leading-snug">{c.title}</h3><p className="text-sm text-muted-foreground">{c.description}</p>
                <div className="mt-auto flex gap-2 pt-2">
                  <Button asChild size="sm" className="flex-1"><Link to="/aluno/leitor/$id" params={{ id: c.id }}>{owned ? "Abrir leitor" : "Pré-visualizar"}</Link></Button>
                  {!owned && <Button asChild size="sm" variant="outline"><Link to="/aluno/compras" search={{ item: c.id }}>{euro(price)}</Link></Button>}
                </div>
              </CardContent></Card>); })}
        </div>)}
    </AppShell>
  );
}
