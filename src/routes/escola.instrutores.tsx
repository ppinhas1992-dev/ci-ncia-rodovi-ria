import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/app/app-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/escola/instrutores")({ head: () => pageHead("Instrutores", "Instrutores da escola."), component: Page });

function Page() {
  const { repo } = useDemo();
  const [q, setQ] = useState("");
  const list = repo.users("instrutor", "e1").filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
  const upcoming = (id: string) => repo.lessonsFor({ instructorId: id }).filter((l) => l.status === "agendada").length;
  return (
    <AppShell role="escola" title="Instrutores" description="Instrutores fictícios da escola.">
      <Input aria-label="Pesquisar instrutores" placeholder="Pesquisar instrutor…" className="mb-4 max-w-sm" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="mb-3 text-xs text-muted-foreground">Carga pedagógica indicativa (dados fictícios); não constitui avaliação de desempenho.</p>
      <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Instrutor</TableHead><TableHead>Alunos atuais</TableHead><TableHead>Aulas agendadas</TableHead><TableHead className="hidden sm:table-cell">Avaliações feitas</TableHead><TableHead className="hidden sm:table-cell">Código</TableHead></TableRow></TableHeader>
        <TableBody>{list.map((i) => (
          <TableRow key={i.id}><TableCell className="font-medium">{i.name}<div className="text-xs text-muted-foreground">{i.email}</div></TableCell><TableCell>{repo.studentsOfInstructor(i.id).length}</TableCell><TableCell>{upcoming(i.id)}</TableCell>
            <TableCell className="hidden sm:table-cell">{repo.users("aluno").flatMap((s) => repo.evaluationsFor(s.id)).filter((e) => e.instructorId === i.id).length}</TableCell>
            <TableCell className="hidden font-mono text-xs sm:table-cell">{repo.codesOf(i.id)[0]?.code ?? "—"}</TableCell></TableRow>))}</TableBody></Table></div>
    </AppShell>
  );
}
