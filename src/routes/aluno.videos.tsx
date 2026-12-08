import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Play, PlayCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/videos")({ head: () => pageHead("Vídeos", "Vídeos pedagógicos (placeholder)."), component: Page });
const ME = "s1";

function Page() {
  const { repo } = useDemo();
  const videos = repo.contents().filter((c) => c.type === "video");
  const [sel, setSel] = useState(videos[0]?.id ?? "");
  const cur = videos.find((v) => v.id === sel);
  const owned = cur ? repo.hasAccess(ME, cur.id) : false;
  return (
    <AppShell role="aluno" title="Vídeos" description="Player ilustrativo: nenhum vídeo real é transmitido neste protótipo.">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex aspect-video flex-col items-center justify-center rounded-lg bg-primary text-primary-foreground">
            {owned ? <><Play className="h-14 w-14" /><p className="mt-2 text-sm">Player placeholder — reprodução simulada</p></> : <><Lock className="h-12 w-12" /><p className="mt-2 text-sm">Sem acesso a este vídeo</p></>}
          </div>
          {cur && <div className="mt-4"><h2 className="text-lg font-semibold">{cur.title}</h2><p className="text-sm text-muted-foreground">Categoria {cur.category} · {cur.durationMin} min</p>
            {!owned && <Button asChild className="mt-3"><Link to="/aluno/compras" search={{ item: cur.id }}>Obter acesso por {euro(repo.catalogItem(cur.id)?.priceCents ?? 0)} (simulação)</Link></Button>}</div>}
        </div>
        <ul className="space-y-2" aria-label="Lista de vídeos">
          {videos.map((v) => { const ok = repo.hasAccess(ME, v.id); return (
            <li key={v.id}><button onClick={() => setSel(v.id)} className={cn("flex w-full items-start gap-3 rounded-lg border bg-card p-3 text-left", sel === v.id && "border-brand-accent ring-1 ring-brand-accent")}>
              <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" /><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{v.title}</span><span className="text-xs text-muted-foreground">Cat. {v.category} · {v.durationMin} min</span></span>
              {ok ? <StatusPill tone="ok">Acesso</StatusPill> : <StatusPill tone="muted">Bloqueado</StatusPill>}</button></li>); })}
        </ul>
      </div>
    </AppShell>
  );
}
