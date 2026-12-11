import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Pencil, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { Field, Pick } from "@/components/app/admin-kit";
import { ContentCover } from "@/components/app/content-cover";
import { EmptyState, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Content, LicenseCategory } from "@/domain/types";
import { validateContent, type Errors } from "@/services/admin";
import { appendAudit } from "@/services/audit";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/conteudos")({ head: () => pageHead("Biblioteca e conteúdos", "Gestão editorial de manuais e vídeos."), component: Page });
type Draft = Partial<Content> & { priceCents?: number; active?: boolean; isNew?: boolean };

function Page() {
  const { repo, state, update } = useDemo();
  const [q, setQ] = useState(""); const [type, setType] = useState("todos"); const [cat, setCat] = useState("todas"); const [st, setSt] = useState("todos");
  const [edit, setEdit] = useState<Draft | null>(null); const [err, setErr] = useState<Errors>({});
  const owners = (id: string) => state.accessRights.filter((a) => a.contentId === id).length;
  const stateOf = (c: Content) => (c.status === "rascunho" ? "rascunho" : repo.catalogItem(c.id)?.active ? "venda" : "fora");
  const list = repo.allContents().filter((c) => c.title.toLowerCase().includes(q.toLowerCase()) && (type === "todos" || c.type === type) && (cat === "todas" || c.category === cat) && (st === "todos" || stateOf(c) === st));
  const open = (c?: Content) => { setErr({}); setEdit(c ? { ...c, priceCents: repo.catalogItem(c.id)?.priceCents ?? 0, active: repo.catalogItem(c.id)?.active ?? false } : { isNew: true, type: "manual", category: "B", status: "rascunho", priceCents: 0, active: false, pages: 3 }); };
  const save = () => {
    if (!edit) return;
    const e = validateContent(edit, state.contents, edit.isNew ? undefined : edit.id);
    if (edit.status === "rascunho" && !edit.isNew && owners(edit.id!) > 0) e["status"] = "Já tem compradores: pode sair do catálogo, mas não voltar a rascunho.";
    setErr(e); if (Object.keys(e).length) return;
    const row: Content = { id: edit.id!, type: edit.type!, category: edit.category!, title: edit.title!.trim(), description: edit.description!.trim(), status: edit.status ?? "ativo", ...(edit.type === "manual" ? { pages: edit.pages! } : { durationMin: edit.durationMin! }) };
    const item = { contentId: row.id, priceCents: edit.priceCents!, active: row.status === "ativo" && !!edit.active };
    update((s) => { const prev = s.catalog.find((c) => c.contentId === row.id);
      const changes = [edit.isNew ? "criado" : "metadados", `estado ${row.status}`, prev && prev.priceCents !== item.priceCents ? `preço ${(prev.priceCents / 100).toFixed(2)} → ${(item.priceCents / 100).toFixed(2)} € (compras futuras)` : "", `${item.active ? "à venda" : "fora do catálogo"}`].filter(Boolean).join(" · ");
      return appendAudit({ ...s,
      contents: edit.isNew ? [...s.contents, row] : s.contents.map((c) => (c.id === row.id ? row : c)),
      catalog: s.catalog.some((c) => c.contentId === row.id) ? s.catalog.map((c) => (c.contentId === row.id ? item : c)) : [...s.catalog, item] }, "conteudo", row.id, changes); });
    toast.success("Conteúdo guardado localmente. Compradores mantêm o acesso."); setEdit(null);
  };
  return (
    <AppShell role="admin" title="Biblioteca e conteúdos" description="Metadados fictícios. Sem carregamento de ficheiros, ligações externas nem reprodução real." actions={<Button onClick={() => open()}><Plus />Novo conteúdo</Button>}>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar conteúdos" placeholder="Pesquisar título…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Pick label="Tipo" value={type} onChange={setType} options={[["todos", "Todos os tipos"], ["manual", "Manuais"], ["video", "Vídeos"]]} />
        <Pick label="Categoria" value={cat} onChange={setCat} options={[["todas", "Todas as categorias"], ["A", "Categoria A"], ["B", "Categoria B"], ["C", "Categoria C"]]} />
        <Pick label="Estado" value={st} onChange={setSt} options={[["todos", "Todos os estados"], ["venda", "À venda"], ["fora", "Fora do catálogo"], ["rascunho", "Rascunho"]]} />
      </div>
      {list.length === 0 ? <EmptyState icon={BookOpen} title="Sem conteúdos para estes filtros" /> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((c) => { const s = stateOf(c); return (
          <li key={c.id} className="flex flex-col overflow-hidden rounded-lg border bg-card">
            <ContentCover title={c.title} category={c.category} type={c.type} className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="flex flex-wrap items-center gap-1.5">{s === "venda" ? <StatusPill tone="ok">À venda</StatusPill> : s === "fora" ? <StatusPill tone="warn">Fora do catálogo</StatusPill> : <StatusPill tone="muted">Rascunho</StatusPill>}<span className="text-xs text-muted-foreground">Cat. {c.category} · {c.type === "manual" ? `${c.pages ?? 0} pág. amostra` : `${c.durationMin ?? 0} min`}</span></div>
              <p className="line-clamp-2 text-sm font-medium">{c.title}</p>
              <div className="mt-auto flex items-center justify-between text-sm"><span>{euro(repo.catalogItem(c.id)?.priceCents ?? 0)} <span className="text-xs text-muted-foreground">· {owners(c.id)} com acesso</span></span>
                <Button size="sm" variant="outline" onClick={() => open(c)} aria-label={`Editar ${c.title}`}><Pencil />Editar</Button></div>
            </div>
          </li>); })}</ul>)}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{edit?.isNew ? "Novo conteúdo fictício" : "Editar conteúdo"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field id="ci" label="Identificador" error={err["id"]}><Input id="ci" disabled={!edit?.isNew} placeholder="ex.: m-b-revisao" value={edit?.id ?? ""} onChange={(e) => setEdit({ ...edit, id: e.target.value.trim() })} /></Field>
          <Field id="ct" label="Título" error={err["title"]}><Input id="ct" value={edit?.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <Field id="cd" label="Descrição" error={err["description"]}><Textarea id="cd" rows={2} value={edit?.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="cty" label="Tipo">{edit?.isNew ? <Pick label="Tipo" value={edit.type ?? "manual"} onChange={(v) => setEdit({ ...edit, type: v as Content["type"] })} options={[["manual", "Manual"], ["video", "Vídeo (placeholder)"]]} /> : <p className="text-sm">{edit?.type === "video" ? "Vídeo" : "Manual"}</p>}</Field>
            <Field id="cca" label="Categoria"><Pick label="Categoria" value={edit?.category ?? "B"} onChange={(v) => setEdit({ ...edit, category: v as LicenseCategory })} options={[["A", "A"], ["B", "B"], ["C", "C"]]} /></Field>
            <Field id="csz" label={edit?.type === "video" ? "Duração (min)" : "Páginas de amostra"} error={err["size"]}><Input id="csz" type="number" min={1} value={(edit?.type === "video" ? edit?.durationMin : edit?.pages) ?? ""} onChange={(e) => setEdit({ ...edit, ...(edit?.type === "video" ? { durationMin: Number(e.target.value) } : { pages: Number(e.target.value) }) })} /></Field>
            <Field id="cp" label="Preço de exemplo (€)" error={err["price"]}><Input id="cp" type="number" min={0} step="0.01" value={((edit?.priceCents ?? 0) / 100).toString()} onChange={(e) => setEdit({ ...edit, priceCents: Math.round(Number(e.target.value) * 100) })} /></Field>
          </div>
          <Field id="cs" label="Estado editorial" error={err["status"]}><Pick label="Estado editorial" value={edit?.status ?? "ativo"} onChange={(v) => setEdit({ ...edit, status: v as "rascunho" | "ativo" })} options={[["rascunho", "Rascunho (oculto aos alunos)"], ["ativo", "Ativo"]]} /></Field>
          <div className="flex items-center gap-2"><Switch id="cav" disabled={edit?.status === "rascunho"} checked={edit?.status !== "rascunho" && !!edit?.active} onCheckedChange={(v) => setEdit({ ...edit, active: v })} /><label htmlFor="cav" className="text-sm">Disponível para compra</label></div>
          <p className="text-xs text-muted-foreground">Retirar do catálogo não remove o acesso de quem já comprou. Novo preço aplica-se só a compras futuras simuladas.</p>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter></DialogContent></Dialog>
    </AppShell>
  );
}
