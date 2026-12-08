import { CalendarClock } from "lucide-react";
import { useDemo } from "@/services/demo-store";
import { fmtDate, fmtDateTime } from "@/services/repository";
import { EmptyState, ScoreBar, StatusPill } from "./ui-kit";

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
