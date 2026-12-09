import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Play } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { ContentCover } from "@/components/app/content-cover";
import { StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import type { Content } from "@/domain/types";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/videos")({ head: () => pageHead("Vídeos", "Vídeos pedagógicos (placeholder)."), component: Page });
const ME = "s1";

function Page() {
  const { repo } = useDemo();
  const videos = repo.contents().filter((c) => c.type === "video");
  const [sel, setSel] = useState(videos[0]?.id ?? "");
  const [cat, setCat] = useState("todas");
  const cur = videos.find((v) => v.id === sel);
  const owned = cur ? repo.hasAccess(ME, cur.id) : false;
  const list = videos.filter((v) => cat === "todas" || v.category === cat);
  const mine = list.filter((v) => repo.hasAccess(ME, v.id)); const discover = list.filter((v) => !repo.hasAccess(ME, v.id));
  const Row = ({ title, items }: { title: string; items: Content[] }) => items.length === 0 ? null : (
    <section className="mt-8"><h2 className="mb-3 text-lg font-bold">{title}</h2>
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2" aria-label={title}>{items.map((v) => { const ok = repo.hasAccess(ME, v.id); return (
        <li key={v.id} className="w-56 shrink-0 snap-start sm:w-64"><button onClick={() => { setSel(v.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={cn("block w-full rounded-lg text-left transition hover:-translate-y-1", sel === v.id && "ring-2 ring-brand-accent ring-offset-2 ring-offset-background")}>
          <ContentCover title={v.title} category={v.category} type="video" locked={!ok} /></button>
          <div className="mt-2 flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">Cat. {v.category} · {v.durationMin} min</span>{ok ? <StatusPill tone="ok">Acesso</StatusPill> : <StatusPill tone="muted">{euro(repo.catalogItem(v.id)?.priceCents ?? 0)}</StatusPill>}</div>
          <p className="mt-0.5 line-clamp-2 text-sm font-medium">{v.title}</p></li>); })}</ul></section>);
  return (
    <AppShell role="aluno" title="Vídeos" description="Player ilustrativo: nenhum vídeo real é transmitido neste protótipo.">
      {cur && <section className="overflow-hidden rounded-2xl bg-primary text-primary-foreground lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="relative flex aspect-video flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_30%,var(--brand-accent),transparent_60%)]">
          {owned ? <><span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-foreground/15 ring-1 ring-primary-foreground/30"><Play className="h-8 w-8" /></span><p className="mt-3 text-sm opacity-85">Player placeholder — reprodução simulada</p></> : <><Lock className="h-12 w-12" /><p className="mt-2 text-sm">Sem acesso a este vídeo</p></>}
        </div>
        <div className="flex flex-col justify-center gap-2 p-5 sm:p-7">
          <span className="text-xs font-semibold uppercase tracking-widest opacity-75">Categoria {cur.category} · {cur.durationMin} min</span>
          <h2 className="text-xl font-bold sm:text-2xl">{cur.title}</h2><p className="text-sm opacity-80">{cur.description}</p>
          <div className="mt-2">{owned ? <StatusPill tone="ok">Adquirido</StatusPill> : <Button asChild variant="secondary"><Link to="/aluno/compras" search={{ item: cur.id }}>Obter acesso por {euro(repo.catalogItem(cur.id)?.priceCents ?? 0)} (simulação)</Link></Button>}</div>
        </div>
      </section>}
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
        {["todas", "A", "B", "C"].map((c) => <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} onClick={() => setCat(c)}>{c === "todas" ? "Todas" : `Categoria ${c}`}</Button>)}
      </div>
      <Row title="Os meus conteúdos" items={mine} />
      <Row title="Descobrir" items={discover} />
      {list.length === 0 && <p className="mt-8 text-sm text-muted-foreground">Sem vídeos nesta categoria.</p>}
    </AppShell>
  );
}
