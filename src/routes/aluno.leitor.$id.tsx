import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { saveOpened } from "@/services/local-progress";
import { AppShell } from "@/components/app/app-shell";
import { EmptyState } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { contents } from "@/data/mock";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/leitor/$id")({
  loader: ({ params }) => { const c = contents.find((x) => x.id === params.id); if (!c) throw notFound(); return { title: c.title }; },
  head: ({ loaderData }) => pageHead(loaderData?.title ?? "Leitor", "Leitor demonstrativo com páginas de amostra."),
  notFoundComponent: () => <div className="p-10 text-center">Conteúdo não encontrado. <Link to="/aluno/biblioteca" className="underline">Voltar à biblioteca</Link></div>,
  errorComponent: () => <div className="p-10 text-center">Não foi possível abrir o leitor.</div>,
  component: Page,
});
const ME = "s1";

function Page() {
  const { id } = Route.useParams();
  const { repo } = useDemo();
  const content = repo.contentById(id);
  const owned = repo.hasAccess(ME, id);
  const pages = repo.samplePages().slice(0, content?.pages ?? 1);
  const visible = owned ? pages.length : 1;
  const [p, setP] = useState(0);
  const locked = p >= visible;
  useEffect(() => { if (content) saveOpened(id, locked ? undefined : p); }, [id, p, locked, content]);
  return (
    <AppShell role="aluno" title={content?.title ?? "Leitor"} description="Leitor demonstrativo — páginas de amostra originais, sem conteúdo real." actions={<Button asChild variant="outline" size="sm"><Link to="/aluno/biblioteca"><ArrowLeft />Biblioteca</Link></Button>}>
      <div className="mx-auto max-w-2xl">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg border bg-card p-8 shadow-sm">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-4xl font-bold text-muted-foreground/10 -rotate-12 select-none">AMOSTRA · DEMO</div>
          {locked ? <EmptyState icon={Lock} title="Página bloqueada" text="Na pré-visualização só a primeira página está disponível." action={<Button asChild><Link to="/aluno/compras" search={{ item: id }}>Ver opções de compra (simulação)</Link></Button>} />
            : <><p className="text-xs uppercase tracking-wide text-muted-foreground">Página {p + 1} de {pages.length}</p><p className="mt-4 leading-relaxed">{pages[p]}</p></>}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Button variant="outline" disabled={p === 0} onClick={() => setP(p - 1)}><ChevronLeft />Anterior</Button>
          <span className="text-sm text-muted-foreground">{p + 1} / {pages.length}</span>
          <Button variant="outline" disabled={p >= pages.length - 1} onClick={() => setP(p + 1)}>Seguinte<ChevronRight /></Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">A marca "Amostra" é apenas visual. Não existe proteção de conteúdos (DRM) neste protótipo.</p>
      </div>
    </AppShell>
  );
}
