import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Check, ClipboardList, Lightbulb, PlayCircle, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/services/demo-store";
import { useLocalToday } from "@/hooks/use-local-today";
import { suggestPlan, transitionPlan, validateObjective, visibleToStudent, contentsFor, type PlanAction, type PlanItem } from "@/services/plan";
import { EmptyState, StatusPill } from "./ui-kit";

const TONE = { sugerido: "warn", validado: "info", concluido: "ok" } as const;
const LABEL = { sugerido: "Sugestão por validar", validado: "Validado pelo instrutor", concluido: "Concluído" };

function ContentLinks({ ids, studentId }: { ids: string[]; studentId: string }) {
  const { repo } = useDemo();
  if (!ids.length) return <p className="text-xs text-muted-foreground">Sem conteúdo associado nesta categoria.</p>;
  return <ul className="flex flex-wrap gap-2">{ids.map((id) => { const c = repo.contentById(id); if (!c) return null; const owned = repo.hasAccess(studentId, id);
    const Icon = c.type === "video" ? PlayCircle : BookOpen;
    const body = <><Icon className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{c.title}</span><span className="text-muted-foreground">· {owned ? "adquirido" : "pré-visualização"}</span></>;
    const cls = "inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-md border bg-background px-2 text-xs hover:border-brand-accent focus-visible:outline-2 focus-visible:outline-ring";
    return <li key={id} className="max-w-full">{c.type === "manual" ? <Link to="/aluno/leitor/$id" params={{ id }} className={cls}>{body}</Link> : <Link to="/aluno/videos" className={cls}>{body}</Link>}</li>; })}</ul>;
}

export function InstructorPlan({ studentId, instructorId = "i1" }: { studentId: string; instructorId?: string }) {
  const { repo, state, update } = useDemo();
  const today = useLocalToday() ?? "";
  const [text, setText] = useState(""); const [comp, setComp] = useState("c1"); const [err, setErr] = useState<string>();
  const s = repo.userById(studentId);
  const items = state.plans.filter((p) => p.studentId === studentId);
  const setItems = (fn: (all: PlanItem[]) => PlanItem[]) => update((st) => ({ ...st, plans: fn(st.plans) }));
  const suggest = () => {
    if (!s?.category) return;
    const add = suggestPlan(studentId, s.category, repo.latestScores(studentId), repo.competencies().map((c) => c.id), repo.contents(), state.plans, today);
    if (!add.length) { toast.info("Sem novas sugestões: todas as competências com nota ≥ 3 ou já têm objetivo aberto."); return; }
    setItems((all) => [...all, ...add]); toast.success(`${add.length} sugestão(ões) criada(s). Valide as que fizerem sentido.`);
  };
  const act = (p: PlanItem, a: PlanAction) => setItems((all) => all.map((x) => (x.id === p.id ? transitionPlan(x, a, instructorId, today) : x)));
  const remove = (p: PlanItem) => setItems((all) => all.filter((x) => x.id !== p.id));
  const addOwn = () => {
    const e = validateObjective(text); setErr(e); if (e || !s?.category) return;
    setItems((all) => [...all, { id: `p-${studentId}-own-${all.length + 1}`, studentId, competencyId: comp, objective: text.trim(), contentIds: contentsFor(comp, s.category!, repo.contents()), status: "validado", createdBy: "instrutor", validatedBy: instructorId, updatedAt: today }]);
    setText(""); toast.success("Objetivo adicionado e validado (local).");
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={suggest}><Lightbulb />Sugerir pelas avaliações</Button></div>
      <p className="text-xs text-muted-foreground">As sugestões usam apenas a última nota por competência (&lt; 3) e um mapa de conteúdos ilustrativo. Só ficam visíveis ao aluno depois de validadas.</p>
      {items.length === 0 ? <EmptyState icon={ClipboardList} title="Plano ainda vazio" text="Crie sugestões a partir das avaliações ou adicione um objetivo." /> : (
        <ul className="space-y-3">{items.map((p) => (
          <li key={p.id} className="rounded-lg border p-3" aria-label={`Objetivo: ${p.objective}`}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><div className="min-w-0"><p className="text-xs text-muted-foreground">{repo.competencies().find((c) => c.id === p.competencyId)?.name}</p><p className="font-medium">{p.objective}</p></div><StatusPill tone={TONE[p.status]}>{LABEL[p.status]}</StatusPill></div>
            <div className="mt-2"><ContentLinks ids={p.contentIds} studentId={studentId} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.status === "sugerido" && <><Button size="sm" onClick={() => act(p, "validar")}><Check />Validar</Button><Button size="sm" variant="ghost" onClick={() => remove(p)}><Trash2 />Descartar</Button></>}
              {p.status === "validado" && <Button size="sm" variant="outline" onClick={() => act(p, "concluir")}><Check />Marcar concluído</Button>}
              {p.status === "concluido" && <Button size="sm" variant="ghost" onClick={() => act(p, "reabrir")}><RotateCcw />Reabrir</Button>}
            </div>
          </li>))}</ul>)}
      <div className="rounded-lg border border-dashed p-3">
        <p className="mb-2 text-sm font-medium">Novo objetivo do instrutor</p>
        <div className="grid gap-2 sm:grid-cols-[180px_1fr_auto]">
          <select aria-label="Competência do objetivo" className="h-10 rounded-md border bg-background px-2 text-sm" value={comp} onChange={(e) => setComp(e.target.value)}>{repo.competencies().map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <Input aria-label="Descrição do objetivo" aria-invalid={!!err} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: sair de estacionamento com observação" />
          <Button onClick={addOwn}>Adicionar</Button>
        </div>
        {err && <p role="alert" className="mt-1 text-xs text-destructive">{err}</p>}
      </div>
    </div>
  );
}

export function StudentPlan({ studentId }: { studentId: string }) {
  const { repo, state } = useDemo();
  const items = visibleToStudent(state.plans, studentId);
  if (!items.length) return <EmptyState icon={ClipboardList} title="Sem objetivos validados" text="Quando o instrutor validar objetivos do teu plano, aparecem aqui com o material de estudo sugerido." />;
  const done = items.filter((p) => p.status === "concluido").length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{done} de {items.length} objetivo(s) concluído(s)</p>
      <ul className="space-y-3">{items.map((p) => (
        <li key={p.id} className="rounded-lg border p-3"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><div className="min-w-0"><p className="text-xs text-muted-foreground">{repo.competencies().find((c) => c.id === p.competencyId)?.name}</p><p className="font-medium">{p.objective}</p></div><StatusPill tone={TONE[p.status]}>{LABEL[p.status]}</StatusPill></div>
          <div className="mt-2"><ContentLinks ids={p.contentIds} studentId={studentId} /></div></li>))}</ul>
    </div>
  );
}
