import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Section, StatusPill } from "./ui-kit";
import { useDemo } from "@/services/demo-store";
import { canAnnotate, practicePoints, transitionPractice } from "@/services/practice";
import type { PracticeRecord } from "@/domain/types";

export function PracticeDiagram({ record }: { record: PracticeRecord }) {
  const points = practicePoints.slice(0, record.step + 1);
  const last = points.at(-1);
  return <div className="rounded-xl border bg-brand-soft p-3">
    <svg viewBox="0 0 490 240" role="img" aria-label="Percurso esquemático simulado, início, cruzamento, rotunda, estacionamento e fim" className="w-full text-primary">
      <path d="M55 180 H150 V70 H310 L430 180" fill="none" stroke="currentColor" strokeWidth="22" opacity=".12" />
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
      {practicePoints.map((p, i) => <g key={p.id}><circle cx={p.x} cy={p.y} r="9" fill="currentColor" opacity={i <= record.step ? 1 : .3} /><text x={p.x} y={p.y + 28} textAnchor="middle" fontSize="11" fill="currentColor">{p.label}</text>{record.events.some((e) => e.pointId === p.id) && <text x={p.x} y={p.y - 18} textAnchor="middle" fontSize="16">◆</text>}</g>)}
    </svg>
    <p className="text-xs text-muted-foreground">● Pontos do percurso · ◆ Observação pedagógica · Linha azul: percurso simulado</p>
    <p className="mt-2 text-sm font-semibold">{last?.minute ?? 0} min · {last?.km ?? 0} km — tempos e distância simulados</p>
  </div>;
}
export function PracticeSession({ lessonId, studentId }: { lessonId: string; studentId: string }) {
  const { state, repo, update } = useDemo();
  const record = state.practices.find((r) => r.lessonId === lessonId);
  const other = state.practices.some((r) => r.lessonId !== lessonId && (r.status === "em curso" || r.status === "pausada"));
  const [pointId, setPoint] = useState("p1"); const [competencyId, setCompetency] = useState("c4"); const [note, setNote] = useState("");
  const replace = (next: PracticeRecord) => update((s) => ({ ...s, practices: s.practices.map((r) => r.lessonId === lessonId ? next : r) }));
  return <Section title="Aula prática · GPS demonstrativo" action={<StatusPill tone="info">{record?.status ?? "por iniciar"}</StatusPill>}>
    <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">Sem GPS real. Percurso, coordenadas e tempo fictícios. Os botões avançam etapas da demonstração, não o relógio. Na condução real, não interagir; pausar apenas depois de estacionar.</p>
    {!record ? <><p className="mb-3 text-sm">Aula selecionada: {repo.lessonsFor({ studentId }).find((l) => l.id === lessonId)?.topic}</p><Button disabled={other} onClick={() => update((s) => ({ ...s, practices: [...s.practices, { lessonId, studentId, instructorId: "i1", status: "em curso", step: 0, events: [], source: "simulado" }] }))}>Iniciar aula simulada</Button>{other && <p className="mt-2 text-sm">Termine a aula em curso antes de iniciar outra.</p>}</> : <>
      <PracticeDiagram record={record} />
      <div className="my-4 flex flex-wrap gap-2">
        {record.status === "em curso" && <Button onClick={() => replace(transitionPractice(record, "pausar"))}>Estacionei · pausar simulação</Button>}
        {record.status === "pausada" && <Button onClick={() => replace(transitionPractice(record, "retomar"))}>Retomar simulação</Button>}
        {(record.status === "em curso" || record.status === "pausada") && <Button variant="outline" onClick={() => replace(transitionPractice(record, "terminar"))}>Terminar aula simulada</Button>}
      </div>
      {canAnnotate(record) && <div className="space-y-3 rounded-lg border p-4"><h3 className="font-semibold">Observações após estacionar / terminar</h3><div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="point">Ponto do percurso</Label><select id="point" className="mt-1 h-11 w-full rounded-md border bg-card px-2" value={pointId} onChange={(e) => setPoint(e.target.value)}>{practicePoints.slice(0, record.step + 1).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div><div><Label htmlFor="competency">Competência associada</Label><select id="competency" className="mt-1 h-11 w-full rounded-md border bg-card px-2" value={competencyId} onChange={(e) => setCompetency(e.target.value)}>{repo.competencies().map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div></div><Label htmlFor="event-note">Observação no percurso</Label><Textarea id="event-note" value={note} onChange={(e) => setNote(e.target.value)} /><Button variant="outline" disabled={!note.trim()} onClick={() => { replace({ ...record, events: [...record.events, { pointId, competencyId, note: note.trim() }] }); setNote(""); }}>Adicionar observação</Button></div>}
      <ul className="mt-3 space-y-2">{record.events.map((e, i) => <li key={i} className="rounded-md border p-3 text-sm"><strong>{practicePoints.find((p) => p.id === e.pointId)?.label} · {repo.competencies().find((c) => c.id === e.competencyId)?.name}</strong><p>{e.note}</p></li>)}</ul>
      {record.status === "terminada" && <p className="mt-3 text-sm font-medium">Percurso terminado. Preencha e valide a avaliação humana abaixo.</p>}
    </>}
  </Section>;
}
