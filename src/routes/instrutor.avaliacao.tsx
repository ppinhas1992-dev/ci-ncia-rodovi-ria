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
import { toast } from "sonner";

export const Route = createFileRoute("/instrutor/avaliacao")({
  validateSearch: z.object({ aluno: z.string().optional() }),
  head: () => pageHead("Avaliação de aula", "Formulário de avaliação pedagógica."), component: Page,
});
const ME = "i1";
const levels = [1, 2, 3, 4, 5];

function Page() {
  const { aluno } = Route.useSearch();
  const { repo, update } = useDemo();
  const students = repo.studentsOfInstructor(ME);
  const [studentId, setStudentId] = useState(aluno && students.some((s) => s.id === aluno) ? aluno : students[0]?.id ?? "");
  const [date, setDate] = useState("2026-12-08");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [overall, setOverall] = useState(3); const [notes, setNotes] = useState(""); const [nextPlan, setNextPlan] = useState("");
  const [saved, setSaved] = useState(false);
  const missing = repo.competencies().filter((c) => !scores[c.id]).length;

  const save = () => {
    if (!studentId) { toast.error("Escolha um aluno."); return; }
    if (missing) { toast.error(`Classifique todas as competências (faltam ${missing}).`); return; }
    update((s) => ({ ...s, evaluations: [...s.evaluations, { id: `av-local-${s.evaluations.length + 1}`, studentId, instructorId: ME, date, scores, overall, notes, nextPlan }] }));
    toast.success("Avaliação gravada localmente neste navegador (demonstração)."); setSaved(true);
  };

  return (
    <AppShell role="instrutor" title="Avaliação de aula" description="A gravação é apenas local, neste navegador.">
      {saved ? (
        <Section title="Avaliação gravada"><p className="text-sm text-muted-foreground">A avaliação foi adicionada ao histórico local do aluno.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link to="/instrutor/aluno/$id" params={{ id: studentId }}>Ver ficha do aluno</Link></Button><Button variant="outline" onClick={() => { setSaved(false); setScores({}); setNotes(""); setNextPlan(""); }}>Nova avaliação</Button></div></Section>
      ) : (
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Section title="Competências (1 a 5)">
          <div className="space-y-4">{repo.competencies().map((c) => (
            <fieldset key={c.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><legend className="sr-only">{c.name}</legend><span className="text-sm">{c.name}</span>
              <div className="flex gap-1">{levels.map((n) => <button key={n} type="button" aria-label={`${c.name}: ${n}`} aria-pressed={scores[c.id] === n} onClick={() => setScores({ ...scores, [c.id]: n })}
                className={cn("h-9 w-9 rounded-md border text-sm font-medium", scores[c.id] === n ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-brand-accent")}>{n}</button>)}</div></fieldset>))}</div>
        </Section>
        <div className="space-y-4">
          <Section title="Aula">
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Aluno</Label><Select value={studentId} onValueChange={setStudentId}><SelectTrigger aria-label="Aluno"><SelectValue placeholder="Escolher" /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1.5"><Label htmlFor="d">Data</Label><Input id="d" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Classificação global</Label><Select value={String(overall)} onValueChange={(v) => setOverall(Number(v))}><SelectTrigger aria-label="Classificação global"><SelectValue /></SelectTrigger><SelectContent>{levels.map((n) => <SelectItem key={n} value={String(n)}>{n} / 5</SelectItem>)}</SelectContent></Select></div>
            </div>
          </Section>
          <Section title="Notas">
            <div className="space-y-3">
              <div className="space-y-1.5"><Label htmlFor="o">Observações</Label><Textarea id="o" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pontos fortes e a melhorar…" /></div>
              <div className="space-y-1.5"><Label htmlFor="p">Plano da próxima aula</Label><Textarea id="p" value={nextPlan} onChange={(e) => setNextPlan(e.target.value)} placeholder="Objetivos da próxima aula…" /></div>
              <Button className="w-full" onClick={save}><Save />Gravar avaliação (local)</Button>
            </div>
          </Section>
        </div>
      </div>)}
    </AppShell>
  );
}
