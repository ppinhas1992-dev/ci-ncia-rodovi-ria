import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { saveOpened, useLocalProgress } from "@/services/local-progress";
import { StatusPill } from "@/components/app/ui-kit";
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
  const [p, setP] = useState(0); const [size, setSize] = useState(1);
  const [progress] = useLocalProgress(); const savedPage = progress.pages[id];
  const [resumed, setResumed] = useState(false);
  useEffect(() => { if (!resumed && savedPage !== undefined && savedPage > 0 && savedPage < visible) { setP(savedPage); setResumed(true); } }, [savedPage, visible, resumed]);
  const locked = p >= visible;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.target as HTMLElement | null)?.closest("input,textarea,select,[role=combobox]")) return;
      if (e.key === "ArrowRight") setP((x) => Math.min(pages.length - 1, x + 1)); if (e.key === "ArrowLeft") setP((x) => Math.max(0, x - 1)); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [pages.length]);
  const inCatalog = repo.catalogItem(id)?.active ?? false;
  useEffect(() => { if (content) saveOpened(id, locked ? undefined : p); }, [id, p, locked, content]);
  return (
    <AppShell role="aluno" title={content?.title ?? "Leitor"} description="Leitor demonstrativo — páginas de amostra originais, sem conteúdo real." actions={<Button asChild variant="outline" size="sm"><Link to="/aluno/biblioteca"><ArrowLeft />Biblioteca</Link></Button>}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            <StatusPill tone={owned ? "ok" : "info"}>{owned ? "Adquirido" : "Pré-visualização"}</StatusPill>
            {!inCatalog && <StatusPill tone="muted">Fora do catálogo{owned ? " · acesso mantido" : ""}</StatusPill>}
            <span className="text-muted-foreground">Versão 1 (exemplo)</span>
            {resumed && <span role="status" className="text-muted-foreground">Retomado na página {p + 1} (progresso local)</span>}
          </div>
          <div className="flex gap-1" role="group" aria-label="Tamanho do texto">
            <Button variant="outline" size="icon" className="min-h-11 min-w-11" aria-label="Diminuir texto" disabled={size <= 0.9} onClick={() => setSize((v) => Math.round((v - 0.1) * 10) / 10)}><Minus /></Button>
            <Button variant="outline" size="icon" className="min-h-11 min-w-11" aria-label="Aumentar texto" disabled={size >= 1.5} onClick={() => setSize((v) => Math.round((v + 0.1) * 10) / 10)}><Plus /></Button>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-lg border bg-card p-8 shadow-sm">
          <div aria-hidden data-wm="AMOSTRA · DEMO" className="pointer-events-none absolute inset-0 flex items-center justify-center text-4xl font-bold text-muted-foreground/10 -rotate-12 select-none before:content-[attr(data-wm)]" />
          {locked ? <EmptyState icon={Lock} title="Página bloqueada" text="Na pré-visualização só a primeira página está disponível." action={<Button asChild><Link to="/aluno/compras" search={{ item: id }}>Ver opções de compra (simulação)</Link></Button>} />
            : <><p className="text-xs uppercase tracking-wide text-muted-foreground">Página {p + 1} de {pages.length}</p><p className="mt-4 leading-relaxed" style={{ fontSize: `${size}rem` }}>{pages[p]}</p></>}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Button variant="outline" disabled={p === 0} onClick={() => setP(p - 1)}><ChevronLeft />Anterior</Button>
          <span className="text-sm text-muted-foreground">{p + 1} / {pages.length}</span>
          <Button variant="outline" disabled={p >= pages.length - 1} onClick={() => setP(p + 1)}>Seguinte<ChevronRight /></Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Setas do teclado mudam de página. A marca "Amostra" é apenas visual. Não existe proteção de conteúdos (DRM) neste protótipo.</p>
      </div>
    </AppShell>
  );
}
