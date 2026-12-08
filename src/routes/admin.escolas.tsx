import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/escolas")({ head: () => pageHead("Escolas", "Escolas na plataforma."), component: Page });

function Page() {
  const { repo } = useDemo();
  return (
    <AppShell role="admin" title="Escolas" description="Escolas fictícias." actions={<Button onClick={() => toast.info("Criação de escolas não disponível no protótipo.")}><Plus />Nova escola</Button>}>
      <div className="rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Escola</TableHead><TableHead>Localidade</TableHead><TableHead>Instrutores</TableHead><TableHead>Alunos</TableHead></TableRow></TableHeader>
        <TableBody>{repo.schools().map((e) => <TableRow key={e.id}><TableCell className="font-medium">{e.name}</TableCell><TableCell>{e.city}</TableCell><TableCell>{repo.users("instrutor", e.id).length}</TableCell><TableCell>{repo.users("aluno", e.id).length}</TableCell></TableRow>)}</TableBody></Table></div>
    </AppShell>
  );
}
