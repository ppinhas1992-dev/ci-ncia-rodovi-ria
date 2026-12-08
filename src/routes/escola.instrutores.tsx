import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/app-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/escola/instrutores")({ head: () => pageHead("Instrutores", "Instrutores da escola."), component: Page });

function Page() {
  const { repo } = useDemo();
  const list = repo.users("instrutor", "e1");
  return (
    <AppShell role="escola" title="Instrutores" description="Instrutores fictícios da escola.">
      <div className="rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Instrutor</TableHead><TableHead>Alunos atuais</TableHead><TableHead className="hidden sm:table-cell">Avaliações feitas</TableHead><TableHead className="hidden sm:table-cell">Código</TableHead></TableRow></TableHeader>
        <TableBody>{list.map((i) => (
          <TableRow key={i.id}><TableCell className="font-medium">{i.name}<div className="text-xs text-muted-foreground">{i.email}</div></TableCell><TableCell>{repo.studentsOfInstructor(i.id).length}</TableCell>
            <TableCell className="hidden sm:table-cell">{repo.users("aluno").flatMap((s) => repo.evaluationsFor(s.id)).filter((e) => e.instructorId === i.id).length}</TableCell>
            <TableCell className="hidden font-mono text-xs sm:table-cell">{repo.codesOf(i.id)[0]?.code ?? "—"}</TableCell></TableRow>))}</TableBody></Table></div>
    </AppShell>
  );
}
