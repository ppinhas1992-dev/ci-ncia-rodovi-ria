import { createFileRoute } from "@tanstack/react-router";
import { Download, FileCheck2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag, EmptyState, Section, StatusPill } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { lessons as demoLessons } from "@/data/mock";
import { useDemo } from "@/services/demo-store";
import { downloadCsv } from "@/services/admin";
import { applyImport, CSV_HEADER, exportCsv, ISSUE_LABEL, parseCsv, preview, type RowResult } from "@/services/schedule-import";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/escola/importar")({ head: () => pageHead("Importar horários", "Importação simulada de horários (sem ligação externa)."), component: Page });
const SCHOOL = "e1";
const SAMPLE = [CSV_HEADER, "SINT-001;s1;i1;2027-01-11T09:00;50;Rotundas", "SINT-002;s2;i1;2027-01-11T09:30;50;Estacionamento", "SINT-003;s1;i1;2027-01-11T09:00;50;Repetida", "SINT-004;s404;i1;2027-01-12T10:00;50;Aluno inexistente"].join("\n");

function Page() {
  const { state, repo, update } = useDemo();
  const [text, setText] = useState(SAMPLE); const [res, setRes] = useState<RowResult[] | null>(null); const [err, setErr] = useState<string>(); const [ok, setOk] = useState(false);
  const existing = [...demoLessons, ...state.importedLessons];
  const run = () => {
    const p = parseCsv(text); setErr(p.error); setOk(false);
    setRes(p.error ? null : preview(p.rows, { schoolId: SCHOOL, existing, userSchool: (id, role) => { const u = repo.userById(id); return u?.role === role ? u.schoolId ?? "" : undefined; } }));
  };
  const counts = res ? { criar: res.filter((r) => r.action === "criar").length, ignorar: res.filter((r) => r.action === "ignorar").length, rejeitar: res.filter((r) => r.action === "rejeitar").length } : null;
  const confirm = () => {
    if (!res) return; const created = applyImport(existing, res, ok);
    update((s) => ({ ...s, importedLessons: [...s.importedLessons, ...created] }));
    toast.success(`${created.length} aula(s) criada(s) localmente. Repetir a importação não duplica.`); setRes(null); setOk(false);
  };
  const mine = state.importedLessons.filter((l) => repo.userById(l.studentId)?.schoolId === SCHOOL);
  return (
    <AppShell role="escola" title="Importar horários" description="Simulação do formato de troca com um futuro sistema de gestão (AGE). Sem ligação externa.">
      <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">Protótipo: dados sintéticos com identificadores de demonstração. Nenhum sistema externo é contactado; nada é aplicado sem confirmação.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="1. Ficheiro (CSV ;)" action={<DemoTag>Sintético</DemoTag>}>
          <Textarea aria-label="Conteúdo CSV" className="min-h-40 font-mono text-xs" value={text} onChange={(e) => { setText(e.target.value); setRes(null); }} />
          <p className="mt-2 text-xs text-muted-foreground">Colunas: {CSV_HEADER}. Datas em hora local AAAA-MM-DDTHH:MM. Máximo 500 linhas.</p>
          {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
          <Button className="mt-3" onClick={run}><FileCheck2 />Pré-visualizar</Button>
        </Section>
        <Section title="2. Pré-visualização e confirmação">
          {!res || !counts ? <EmptyState icon={Upload} title="Sem pré-visualização" text="Valide o ficheiro para ver o que seria criado, ignorado ou rejeitado." /> : <>
            <p className="mb-2 text-sm" aria-live="polite">{counts.criar} a criar · {counts.ignorar} já importada(s) · {counts.rejeitar} rejeitada(s)</p>
            <div className="max-h-72 overflow-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Linha</TableHead><TableHead>Id externo</TableHead><TableHead>Resultado</TableHead><TableHead>Motivo</TableHead></TableRow></TableHeader>
              <TableBody>{res.map((r) => <TableRow key={r.line}><TableCell>{r.line}</TableCell><TableCell className="font-mono text-xs">{r.row?.externalId || "—"}</TableCell>
                <TableCell><StatusPill tone={r.action === "criar" ? "ok" : r.action === "ignorar" ? "muted" : "warn"}>{r.action === "criar" ? "Criar" : r.action === "ignorar" ? "Ignorar" : "Rejeitar"}</StatusPill></TableCell>
                <TableCell className="text-xs">{r.issues.map((i) => ISSUE_LABEL[i]).join("; ") || "—"}</TableCell></TableRow>)}</TableBody></Table></div>
            <label className="mt-3 flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={ok} onCheckedChange={(v) => setOk(!!v)} />Revi a pré-visualização; criar só as linhas marcadas "Criar".</label>
            <Button className="mt-2" disabled={!ok || counts.criar === 0} onClick={confirm}>Confirmar importação (local)</Button>
            <p className="mt-2 text-xs text-muted-foreground">Conflitos e duplicados nunca são resolvidos automaticamente: corrija na origem e importe de novo.</p>
          </>}
        </Section>
      </div>
      <Section className="mt-4" title={`Aulas importadas (${mine.length})`} action={mine.length > 0 && <Button size="sm" variant="outline" onClick={() => downloadCsv("horarios-demo.csv", exportCsv(mine))}><Download />Exportar CSV</Button>}>
        {mine.length === 0 ? <EmptyState icon={Upload} title="Ainda sem aulas importadas" /> : <ul className="space-y-1 text-sm">{mine.map((l) => <li key={l.id}><span className="font-mono text-xs">{l.externalId}</span> · {l.date.replace("T", " ")} · {repo.userById(l.studentId)?.name} com {repo.userById(l.instructorId)?.name} · {l.topic}</li>)}</ul>}
        <p className="mt-2 text-xs text-muted-foreground">Ficam guardadas à parte das aulas de demonstração e não alteram vendas, avaliações nem atribuições. A exportação contém apenas identificadores.</p>
      </Section>
    </AppShell>
  );
}
