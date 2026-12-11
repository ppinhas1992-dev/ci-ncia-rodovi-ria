import { createFileRoute } from "@tanstack/react-router";
import { ClipboardCheck, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { Field } from "@/components/app/admin-kit";
import { DemoTag, EmptyState, Section, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/services/demo-store";
import { appendAudit } from "@/services/audit";
import { PHASES, latestVersions, publishVersion, validateTemplate, type EvalTemplate } from "@/services/templates";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/modelos")({ head: () => pageHead("Modelos de avaliação", "Modelos de avaliação versionados (demonstração)."), component: Page });

function Page() {
  const { state, repo, update } = useDemo();
  const [edit, setEdit] = useState<EvalTemplate | null>(null); const [err, setErr] = useState<Record<string, string>>({});
  const latest = latestVersions(state.templates).sort((a, b) => a.category.localeCompare(b.category) || a.phase.localeCompare(b.phase));
  const uses = (t: EvalTemplate) => state.evaluations.filter((e) => e.templateId === t.id && e.templateVersion === t.version).length;
  const save = () => {
    if (!edit) return; const e = validateTemplate(edit); setErr(e); if (Object.keys(e).length) return;
    update((s) => appendAudit({ ...s, templates: publishVersion(s.templates, edit.id, { name: edit.name.trim(), competencyIds: edit.competencyIds, criteria: edit.criteria, scale: edit.scale.map((x) => x.trim()) }, new Date().toISOString().slice(0, 10)) }, "modelo", edit.id, `Nova versão v${edit.version + 1} publicada`));
    toast.success(`Versão ${edit.version + 1} publicada. Avaliações anteriores mantêm a versão ${edit.version}.`); setEdit(null);
  };
  return (
    <AppShell role="admin" title="Modelos de avaliação" description="Configuração demonstrativa por categoria e fase. Editar cria uma nova versão; as anteriores não mudam.">
      <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">Modelos e critérios meramente exemplificativos, não oficiais (não validados pelo IMT). A avaliação é sempre feita pelo instrutor.</p>
      {latest.length === 0 ? <EmptyState icon={ClipboardCheck} title="Sem modelos" /> : (
        <div className="grid gap-4 md:grid-cols-2">{latest.map((t) => {
          const versions = state.templates.filter((x) => x.id === t.id).sort((a, b) => b.version - a.version);
          return (
            <Section key={t.id} title={t.name} action={<Button size="sm" variant="outline" aria-label={`Editar ${t.name}`} onClick={() => { setErr({}); setEdit({ ...t, criteria: { ...t.criteria }, scale: [...t.scale] }); }}><Pencil />Editar</Button>}>
              <div className="space-y-2 text-sm">
                <p><StatusPill tone="info">Cat. {t.category}</StatusPill> <StatusPill tone="muted">{PHASES.find((p) => p.value === t.phase)?.label}</StatusPill> <DemoTag>Exemplo</DemoTag></p>
                <p className="text-muted-foreground">{t.competencyIds.length} competência(s): {t.competencyIds.map((id) => repo.competencies().find((c) => c.id === id)?.name).join(", ")}</p>
                <p className="text-xs text-muted-foreground">Escala: {t.scale.map((s, i) => `${i + 1} ${s}`).join(" · ")}</p>
                <details><summary className="cursor-pointer text-xs font-medium">Versões ({versions.length})</summary>
                  <ul className="mt-1 text-xs">{versions.map((v) => <li key={v.version}>v{v.version} · {v.createdAt} · {uses(v)} avaliação(ões) · só leitura</li>)}</ul></details>
              </div>
            </Section>);
        })}</div>)}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>Nova versão de {edit?.name}</DialogTitle><DialogDescription>Publicar cria a versão {(edit?.version ?? 0) + 1}. A versão atual fica guardada sem alterações.</DialogDescription></DialogHeader>
          {edit && <div className="space-y-4">
            <Field id="tn" label="Nome" error={err["name"]}><Input id="tn" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <fieldset><legend className="mb-2 text-sm font-medium">Competências e critérios</legend>{err["competencyIds"] && <p role="alert" className="mb-2 text-xs text-destructive">{err["competencyIds"]}</p>}
              <div className="space-y-2">{repo.competencies().map((c) => { const on = edit.competencyIds.includes(c.id); return (
                <div key={c.id} className="rounded-md border p-2"><label className="flex min-h-9 items-center gap-2 text-sm"><Checkbox checked={on} onCheckedChange={(v) => setEdit({ ...edit, competencyIds: v ? [...edit.competencyIds, c.id] : edit.competencyIds.filter((x) => x !== c.id) })} />{c.name}</label>
                  {on && <Input aria-label={`Critério para ${c.name}`} className="mt-1" placeholder="Critério observável (opcional)" value={edit.criteria[c.id] ?? ""} onChange={(e) => setEdit({ ...edit, criteria: { ...edit.criteria, [c.id]: e.target.value.slice(0, 120) } })} />}</div>); })}</div></fieldset>
            <fieldset><legend className="mb-2 text-sm font-medium">Escala (1 a 5)</legend>{err["scale"] && <p role="alert" className="mb-2 text-xs text-destructive">{err["scale"]}</p>}
              <div className="grid gap-2 sm:grid-cols-2">{edit.scale.map((s, i) => <Input key={i} aria-label={`Nível ${i + 1}`} value={s} onChange={(e) => setEdit({ ...edit, scale: edit.scale.map((x, j) => (j === i ? e.target.value.slice(0, 40) : x)) })} />)}</div></fieldset>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Publicar nova versão</Button></DialogFooter></DialogContent></Dialog>
    </AppShell>
  );
}
