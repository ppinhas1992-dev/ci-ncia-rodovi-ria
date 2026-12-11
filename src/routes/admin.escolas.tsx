import { createFileRoute, Link } from "@tanstack/react-router";
import { appendAudit } from "@/services/audit";
import { Building2, Pencil, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { Field, Pick } from "@/components/app/admin-kit";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { School } from "@/domain/types";
import { nextId, validateSchool, type Errors } from "@/services/admin";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/escolas")({ head: () => pageHead("Escolas", "Escolas na plataforma."), component: Page });

function Page() {
  const { repo, state, update } = useDemo();
  const [q, setQ] = useState(""); const [st, setSt] = useState("todos");
  const [edit, setEdit] = useState<Partial<School> | null>(null); const [err, setErr] = useState<Errors>({});
  const list = repo.schools().filter((e) => `${e.name} ${e.city}`.toLowerCase().includes(q.toLowerCase()) && (st === "todos" || (st === "ativa") === (e.active !== false)));
  const save = () => {
    if (!edit) return; const e = validateSchool(edit, state.schools, edit.id); setErr(e); if (Object.keys(e).length) return;
    const row: School = { id: edit.id ?? nextId("e", state.schools), name: edit.name!.trim(), city: edit.city!.trim(), active: edit.active !== false };
    update((s) => appendAudit({ ...s, schools: edit.id ? s.schools.map((x) => (x.id === row.id ? row : x)) : [...s.schools, row] }, "estado", row.id, edit.id ? `Escola editada${"active" in row ? ` · ${row.active === false ? "inativa" : "ativa"}` : ""}` : "Escola criada"));
    toast.success(edit.id ? "Escola atualizada (local)." : "Escola fictícia criada (local)."); setEdit(null);
  };
  return (
    <AppShell role="admin" title="Escolas" description="Escolas fictícias. Desativar não apaga histórico; não é controlo de acesso real." actions={<Button onClick={() => { setErr({}); setEdit({ active: true }); }}><Plus />Nova escola</Button>}>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar escolas" placeholder="Pesquisar por nome ou localidade…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Pick label="Estado" value={st} onChange={setSt} options={[["todos", "Todos os estados"], ["ativa", "Ativas"], ["inativa", "Inativas"]]} />
      </div>
      {list.length === 0 ? <EmptyState icon={Building2} title="Sem escolas para estes filtros" /> : (
        <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Escola</TableHead><TableHead className="hidden sm:table-cell">Localidade</TableHead><TableHead>Instrutores</TableHead><TableHead>Alunos</TableHead><TableHead>Estado</TableHead><TableHead><span className="sr-only">Ações</span></TableHead></TableRow></TableHeader>
          <TableBody>{list.map((e) => <TableRow key={e.id}><TableCell className="font-medium"><Link to="/admin/escola/$id" params={{ id: e.id }} className="text-primary underline-offset-2 hover:underline">{e.name}</Link></TableCell><TableCell className="hidden sm:table-cell">{e.city}</TableCell><TableCell>{repo.users("instrutor", e.id).length}</TableCell><TableCell>{repo.users("aluno", e.id).length}</TableCell>
            <TableCell>{e.active === false ? <StatusPill tone="muted">Inativa</StatusPill> : <StatusPill tone="ok">Ativa</StatusPill>}</TableCell>
            <TableCell><Button size="icon" variant="ghost" aria-label={`Editar ${e.name}`} onClick={() => { setErr({}); setEdit(e); }}><Pencil /></Button></TableCell></TableRow>)}</TableBody></Table></div>)}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}><DialogContent><DialogHeader><DialogTitle>{edit?.id ? "Editar escola" : "Nova escola fictícia"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field id="sn" label="Nome" error={err["name"]}><Input id="sn" value={edit?.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field id="sc" label="Localidade (fictícia)" error={err["city"]}><Input id="sc" value={edit?.city ?? ""} onChange={(e) => setEdit({ ...edit, city: e.target.value })} /></Field>
          <div className="flex items-center gap-2"><Switch id="sa" checked={edit?.active !== false} onCheckedChange={(v) => setEdit({ ...edit, active: v })} /><label htmlFor="sa" className="text-sm">Ativa</label></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter></DialogContent></Dialog>
    </AppShell>
  );
}
