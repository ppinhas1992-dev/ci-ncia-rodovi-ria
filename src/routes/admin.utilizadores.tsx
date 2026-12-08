import { createFileRoute } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { roleLabel } from "@/components/app/navigation";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Role } from "@/domain/types";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/utilizadores")({ head: () => pageHead("Utilizadores", "Utilizadores e papéis."), component: Page });

function Page() {
  const { repo } = useDemo(); const [q, setQ] = useState(""); const [role, setRole] = useState("todos");
  const list = repo.users(role === "todos" ? undefined : (role as Role)).filter((u) => u.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <AppShell role="admin" title="Utilizadores" description="Contas fictícias. Não existe gestão de contas real.">
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar utilizadores" placeholder="Pesquisar…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={role} onValueChange={setRole}><SelectTrigger aria-label="Papel"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os papéis</SelectItem>{(Object.keys(roleLabel) as Role[]).map((r) => <SelectItem key={r} value={r}>{roleLabel[r]}</SelectItem>)}</SelectContent></Select>
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="Sem resultados" /> : (
      <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>Papel</TableHead><TableHead className="hidden md:table-cell">Email (fictício)</TableHead><TableHead>Escola</TableHead></TableRow></TableHeader>
        <TableBody>{list.map((u) => <TableRow key={u.id}><TableCell className="font-medium">{u.name}</TableCell><TableCell><StatusPill tone="info">{roleLabel[u.role]}</StatusPill></TableCell><TableCell className="hidden text-muted-foreground md:table-cell">{u.email}</TableCell><TableCell>{repo.schoolById(u.schoolId)?.name ?? "—"}</TableCell></TableRow>)}</TableBody></Table></div>)}
    </AppShell>
  );
}
