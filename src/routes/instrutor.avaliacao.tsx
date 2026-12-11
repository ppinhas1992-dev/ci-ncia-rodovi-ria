import { createFileRoute, Link } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { AppShell } from "@/components/app/app-shell";
import { Section } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDemo } from "@/services/demo-store";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";
import { PracticeSession } from "@/components/app/practice-session";
import { canValidate } from "@/services/practice";
import { toast } from "sonner";
import { PHASES, templateFor, type Phase } from "@/services/templates";

export const Route = createFileRoute("/instrutor/avaliacao")({
  validateSearch: z.object({ aluno: z.string().optional(), aula: z.string().optional() }),
  head: () => pageHead("Avaliação de aula", "Formulário de avaliação pedagógica."), component: Page,
});
const ME = "i1";
const levels = [1, 2, 3, 4, 5];

function Page() {
  const { aluno, aula } = Route.useSearch();
  const { state, repo, update } = useDemo();
  const students = repo.studentsOfInstructor(ME);
  const [studentId, setStudentId] = useState(aluno && students.some((s) => s.id === aluno) ? aluno : students[0]?.id ?? "");
  const [date, setDate] = useState("2026-12-08");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [overall, setOverall] = useState(3); const [notes, setNotes] = useState(""); const [nextPlan, setNextPlan] = useState("");
  const [saved, setSaved] = useState(false);
  const [phase, setPhase] = useState<Phase>("intermedia");
  const template = templateFor(state.templates, repo.userById(studentId)?.category, phase);
  const comps = template ? repo.competencies().filter((c) => template.competencyIds.includes(c.id)) : repo.competencies();
  const scale = template?.scale ?? [];
  const missing = comps.filter((c) => !scores[c.id]).length;

  const lesson = repo.lessonsFor({ studentId, instructorId: ME }).find((l) => l.id === aula);
  const practice = state.practices.find((r) => r.lessonId === lesson?.id);
  const blocked = !!lesson && practice?.status !== "terminada";

  const save = () => {
    if (lesson && (!practice || !canValidate(practice, scores, comps.map((c) => c.id)))) { toast.error("Termine a aula simulada e classifique todas as competências."); return; }
    if (!studentId) { toast.error("Escolha um aluno."); return; }
    if (missing) { toast.error(`Classifique todas as competências (faltam ${missing}).`); return; }
    update((s) => ({ ...s, practices: s.practices.map((r) => r.lessonId === lesson?.id ? { ...r, status: "validada" as const, log: [...(r.log ?? []), { action: "validar" as const, at: new Date().toISOString() }] } : r), evaluations: [...s.evaluations, { id: `av-local-${s.evaluations.length + 1}`, studentId, instructorId: ME, ...(lesson ? { lessonId: lesson.id } : {}), date: lesson?.date.slice(0, 10) ?? date, scores: Object.fromEntries(comps.map((c) => [c.id, scores[c.id]!])), overall, notes, nextPlan, phase, ...(template ? { templateId: template.id, templateVersion: template.version } : {}) }] }));
    toast.success("Avaliação gravada localmente neste navegador (demonstração)."); setSaved(true);
  };

  return (
    <AppShell role="instrutor" title="Avaliação de aula" description="A gravação é apenas local, neste navegador.">
      {saved || practice?.status === "validada" ? (
        <Section title="Avaliação gravada"><p className="text-sm text-muted-foreground">A avaliação foi adicionada ao histórico local do aluno.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link to="/instrutor/aluno/$id" params={{ id: studentId }}>Ver ficha do aluno</Link></Button><Button asChild variant="outline"><Link to="/instrutor/avaliacao" search={{}}>Nova avaliação</Link></Button></div></Section>
      ) : (
      <div className="space-y-5">
        {lesson && <PracticeSession key={lesson.id} lessonId={lesson.id} studentId={studentId} />}
        <p className="text-sm text-muted-foreground">Avaliação pelo instrutor: 1 — a desenvolver · 3 — em consolidação · 5 — autónomo. O percurso não atribui notas.</p>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Section title="Competências (1 a 5)">
          <div className="mb-4 grid gap-2 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center">
            <Select value={phase} onValueChange={(v) => setPhase(v as Phase)}><SelectTrigger aria-label="Fase de formação"><SelectValue /></SelectTrigger><SelectContent>{PHASES.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent></Select>
            <p className="text-xs text-muted-foreground">{template ? `Modelo: ${template.name} · versão ${template.version}` : "Sem modelo para esta categoria: todas as competências."}</p>
          </div>
          <div className="space-y-4">{comps.map((c) => (
            <fieldset key={c.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><legend className="sr-only">{c.name}</legend><span className="text-sm">{c.name}{template?.criteria[c.id] && <span className="block text-xs text-muted-foreground">{template.criteria[c.id]}</span>}{scores[c.id] && scale[scores[c.id]! - 1] && <span className="block text-xs text-primary">{scale[scores[c.id]! - 1]}</span>}</span>
              <div className="flex gap-1">{levels.map((n) => <button key={n} type="button" aria-label={`${c.name}: ${n}`} aria-pressed={scores[c.id] === n} onClick={() => setScores({ ...scores, [c.id]: n })}
                className={cn("h-11 w-11 rounded-md border text-sm font-medium", scores[c.id] === n ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-brand-accent")}>{n}</button>)}</div></fieldset>))}</div>
        </Section>
        <div className="space-y-4">
          <Section title="Aula">
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Aluno</Label><Select value={studentId} disabled={!!lesson} onValueChange={setStudentId}><SelectTrigger aria-label="Aluno"><SelectValue placeholder="Escolher" /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1.5"><Label htmlFor="d">Data</Label><Input id="d" disabled={!!lesson} type="date" value={lesson?.date.slice(0, 10) ?? date} onChange={(e) => setDate(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Classificação global</Label><Select value={String(overall)} onValueChange={(v) => setOverall(Number(v))}><SelectTrigger aria-label="Classificação global"><SelectValue /></SelectTrigger><SelectContent>{levels.map((n) => <SelectItem key={n} value={String(n)}>{n} / 5</SelectItem>)}</SelectContent></Select></div>
            </div>
          </Section>
          <Section title="Notas">
            <div className="space-y-3">
              <div className="space-y-1.5"><Label htmlFor="o">Observações</Label><Textarea id="o" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pontos fortes e a melhorar…" /></div>
              <div className="space-y-1.5"><Label htmlFor="p">Plano da próxima aula</Label><Textarea id="p" value={nextPlan} onChange={(e) => setNextPlan(e.target.value)} placeholder="Objetivos da próxima aula…" /></div>
              <p className="text-xs text-muted-foreground">{comps.length - missing}/{comps.length} competências classificadas · gravação neste navegador</p><Button className="h-12 w-full" disabled={blocked} onClick={save}><Save />{lesson ? "Validar avaliação e aula (local)" : "Gravar avaliação (local)"}</Button>
            </div>
          </Section>
        </div>
      </div></div>)}
    </AppShell>
  );
}
