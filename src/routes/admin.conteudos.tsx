import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, PlayCircle, Upload } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/conteudos")({ head: () => pageHead("Biblioteca e conteúdos", "Gestão de manuais e vídeos."), component: Page });

function Page() {
  const { repo, state } = useDemo();
  return (
    <AppShell role="admin" title="Biblioteca e conteúdos" description="Manuais e vídeos de demonstração." actions={<Button onClick={() => toast.info("Carregamento de ficheiros desativado no protótipo.")}><Upload />Carregar conteúdo</Button>}>
      <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Conteúdo</TableHead><TableHead>Tipo</TableHead><TableHead>Cat.</TableHead><TableHead>Alunos com acesso</TableHead><TableHead>Catálogo</TableHead></TableRow></TableHeader>
        <TableBody>{repo.contents().map((c) => <TableRow key={c.id}><TableCell className="font-medium">{c.title}</TableCell><TableCell>{c.type === "manual" ? <BookOpen className="h-4 w-4" aria-label="Manual" /> : <PlayCircle className="h-4 w-4" aria-label="Vídeo" />}</TableCell><TableCell>{c.category}</TableCell>
          <TableCell>{state.accessRights.filter((a) => a.contentId === c.id).length}</TableCell><TableCell>{repo.catalogItem(c.id)?.active ? <StatusPill tone="ok">Ativo</StatusPill> : <StatusPill tone="muted">Inativo</StatusPill>}</TableCell></TableRow>)}</TableBody></Table></div>
    </AppShell>
  );
}
