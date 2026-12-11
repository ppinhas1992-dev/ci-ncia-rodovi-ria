import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { Field, Pick } from "@/components/app/admin-kit";
import { roleLabel } from "@/components/app/navigation";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { LicenseCategory, Role, User } from "@/domain/types";
import { nextId, validateUser, type Errors } from "@/services/admin";
import { appendAudit } from "@/services/audit";
import { useDemo } from "@/services/demo-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/utilizadores")({ head: () => pageHead("Utilizadores", "Utilizadores e papéis."), component: Page });
const prefix: Record<Role, string> = { aluno: "s", instrutor: "i", escola: "d", admin: "a" };

function Page() {
  const { repo, state, update } = useDemo();
  const [q, setQ] = useState(""); const [role, setRole] = useState("todos"); const [school, setSchool] = useState("todas"); const [st, setSt] = useState("todos");
  const [edit, setEdit] = useState<Partial<User> | null>(null); const [err, setErr] = useState<Errors>({});
  const list = repo.users(role === "todos" ? undefined : (role as Role)).filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()) && (school === "todas" || u.schoolId === school) && (st === "todos" || (st === "ativo") === (u.active !== false)));
  const save = () => {
    if (!edit) return; const e = validateUser(edit, state.users, edit.id); setErr(e); if (Object.keys(e).length) return;
    const r = edit.role ?? "aluno";
    const row: User = { id: edit.id ?? nextId(prefix[r], state.users), name: edit.name!.trim(), email: edit.email!.trim(), role: r, active: edit.active !== false, ...(r !== "admin" && edit.schoolId ? { schoolId: edit.schoolId } : {}), ...(r === "aluno" ? { category: edit.category ?? "B" } : {}) };
    update((s) => appendAudit({ ...s, users: edit.id ? s.users.map((x) => (x.id === row.id ? row : x)) : [...s.users, row] }, "estado", row.id, edit.id ? `Utilizador editado (${row.role})${"active" in row ? ` · ${row.active === false ? "inativo" : "ativo"}` : ""}` : `Utilizador criado (${row.role})`));
    toast.success(edit.id ? "Utilizador atualizado (local)." : "Utilizador fictício criado (local)."); setEdit(null);
  };
  return (
    <AppShell role="admin" title="Utilizadores" description="Contas fictícias. Papéis e estados são ilustrativos, não controlam acesso real." actions={<Button onClick={() => { setErr({}); setEdit({ role: "aluno", active: true, schoolId: "e1", category: "B" }); }}><Plus />Novo utilizador</Button>}>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar utilizadores" placeholder="Pesquisar nome ou email…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Pick label="Papel" value={role} onChange={setRole} options={[["todos", "Todos os papéis"], ...(Object.keys(roleLabel) as Role[]).map((r): [string, string] => [r, roleLabel[r]])]} />
        <Pick label="Escola" value={school} onChange={setSchool} options={[["todas", "Todas as escolas"], ...repo.schools().map((e): [string, string] => [e.id, e.name])]} />
        <Pick label="Estado" value={st} onChange={setSt} options={[["todos", "Todos os estados"], ["ativo", "Ativos"], ["inativo", "Inativos"]]} />
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="Sem resultados" /> : (
      <div className="overflow-x-auto rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>Papel</TableHead><TableHead className="hidden md:table-cell">Email (fictício)</TableHead><TableHead className="hidden sm:table-cell">Escola</TableHead><TableHead>Estado</TableHead><TableHead><span className="sr-only">Ações</span></TableHead></TableRow></TableHeader>
        <TableBody>{list.map((u) => <TableRow key={u.id}><TableCell className="font-medium">{u.name}</TableCell><TableCell><StatusPill tone="info">{roleLabel[u.role]}</StatusPill></TableCell><TableCell className="hidden text-muted-foreground md:table-cell">{u.email}</TableCell><TableCell className="hidden sm:table-cell">{repo.schoolById(u.schoolId)?.name ?? "—"}</TableCell>
          <TableCell>{u.active === false ? <StatusPill tone="muted">Inativo</StatusPill> : <StatusPill tone="ok">Ativo</StatusPill>}</TableCell>
          <TableCell><Button size="icon" variant="ghost" aria-label={`Editar ${u.name}`} onClick={() => { setErr({}); setEdit(u); }}><Pencil /></Button></TableCell></TableRow>)}</TableBody></Table></div>)}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}><DialogContent><DialogHeader><DialogTitle>{edit?.id ? "Editar utilizador" : "Novo utilizador fictício"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field id="un" label="Nome" error={err["name"]}><Input id="un" value={edit?.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field id="ue" label="Email fictício" error={err["email"]}><Input id="ue" placeholder="nome@exemplo.invalid" value={edit?.email ?? ""} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="ur" label="Papel">{edit?.id ? <p className="text-sm">{roleLabel[edit.role ?? "aluno"]} <span className="text-xs text-muted-foreground">(não alterável: preserva histórico)</span></p> : <Pick label="Papel" value={edit?.role ?? "aluno"} onChange={(v) => setEdit({ ...edit, role: v as Role })} options={(Object.keys(roleLabel) as Role[]).map((r) => [r, roleLabel[r]])} />}</Field>
            {edit?.role !== "admin" && <Field id="us" label="Escola" error={err["schoolId"]}><Pick label="Escola" value={edit?.schoolId ?? ""} onChange={(v) => setEdit({ ...edit, schoolId: v })} options={repo.schools().map((e) => [e.id, e.name])} /></Field>}
            {edit?.role === "aluno" && <Field id="uc" label="Categoria"><Pick label="Categoria" value={edit.category ?? "B"} onChange={(v) => setEdit({ ...edit, category: v as LicenseCategory })} options={[["A", "A"], ["B", "B"], ["C", "C"]]} /></Field>}
          </div>
          <div className="flex items-center gap-2"><Switch id="ua" checked={edit?.active !== false} onCheckedChange={(v) => setEdit({ ...edit, active: v })} /><label htmlFor="ua" className="text-sm">Ativo</label></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter></DialogContent></Dialog>
    </AppShell>
  );
}
