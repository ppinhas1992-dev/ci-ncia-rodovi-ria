import { CalendarClock, Route } from "lucide-react";
import { useDemo } from "@/services/demo-store";
import { fmtDate, fmtDateTime } from "@/services/repository";
import { practicePoints } from "@/services/practice";
import { PracticeDiagram } from "./practice-session";
import { DemoTag, EmptyState, ScoreBar, StatusPill } from "./ui-kit";

export function StudentProgress({ studentId }: { studentId: string }) {
  const { repo } = useDemo(); const scores = repo.latestScores(studentId);
  return <div className="space-y-3">{repo.competencies().map((c) => <ScoreBar key={c.id} label={c.name} value={scores[c.id] ?? 0} />)}</div>;
}

export function LessonTable({ studentId }: { studentId: string }) {
  const { repo } = useDemo(); const ls = repo.lessonsFor({ studentId });
  if (!ls.length) return <EmptyState icon={CalendarClock} title="Sem aulas registadas" />;
  return <ul className="divide-y">{ls.map((l) => (
    <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2.5 text-sm"><div className="min-w-0"><p className="truncate font-medium">{l.topic}</p><p className="text-xs text-muted-foreground">{fmtDateTime(l.date)} · {repo.userById(l.instructorId)?.name}</p></div>
      <StatusPill tone={l.status === "realizada" ? "ok" : l.status === "agendada" ? "info" : "muted"}>{l.status}</StatusPill></li>))}</ul>;
}

export function EvaluationList({ studentId }: { studentId: string }) {
  const { repo } = useDemo(); const ev = [...repo.evaluationsFor(studentId)].reverse();
  if (!ev.length) return <EmptyState icon={CalendarClock} title="Sem avaliações" text="As avaliações de aula aparecem aqui." />;
  return <ul className="space-y-3">{ev.map((e) => (
    <li key={e.id} className="rounded-md border p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{fmtDate(e.date)} · {repo.userById(e.instructorId)?.name}</span><StatusPill tone="info">Global {e.overall}/5</StatusPill></div>
      <p className="mt-2"><span className="text-muted-foreground">Observações:</span> {e.notes || "—"}</p><p><span className="text-muted-foreground">Próxima aula:</span> {e.nextPlan || "—"}</p></li>))}</ul>;
}

export function StudentPracticeHistory({ studentId }: { studentId: string }) {
  const { repo, state } = useDemo();
  const records = state.practices.filter((r) => r.studentId === studentId && r.status === "validada");
  if (!records.length) return <EmptyState icon={Route} title="Sem percursos validados" text="Quando o instrutor validar uma aula prática demonstrativa, o resumo aparece aqui." />;
  return <div className="space-y-5">{records.map((r) => {
    const lesson = repo.lessonsFor({ studentId }).find((l) => l.id === r.lessonId);
    const evaluation = repo.evaluationsFor(studentId).find((e) => e.lessonId === r.lessonId);
    return <article key={r.lessonId} className="rounded-xl border p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">{lesson?.topic ?? "Aula prática"}</h3><p className="text-xs text-muted-foreground">{lesson ? fmtDateTime(lesson.date) : "Data não disponível"} · {repo.userById(r.instructorId)?.name}</p></div><StatusPill tone="ok">Validada pelo instrutor</StatusPill></div>
      <PracticeDiagram record={r} />
      {!!r.events.length && <ul className="mt-3 space-y-2">{r.events.map((e, i) => <li key={i} className="rounded-md bg-brand-soft p-3 text-sm"><strong>{practicePoints.find((p) => p.id === e.pointId)?.label} · {repo.competencies().find((c) => c.id === e.competencyId)?.name}</strong><p>{e.note}</p></li>)}</ul>}
      {evaluation && <div className="mt-3 rounded-md border p-3 text-sm"><div className="mb-2 flex items-center justify-between gap-2"><strong>Avaliação pedagógica</strong><StatusPill tone="info">Global {evaluation.overall}/5</StatusPill></div><p><span className="text-muted-foreground">Observações:</span> {evaluation.notes || "—"}</p><p><span className="text-muted-foreground">Próxima aula:</span> {evaluation.nextPlan || "—"}</p></div>}
    </article>;
  })}</div>;
}
