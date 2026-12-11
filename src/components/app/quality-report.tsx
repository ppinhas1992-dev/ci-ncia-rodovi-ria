import { Download, GaugeCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { downloadCsv } from "@/services/admin";
import { MIN_SAMPLE, pct, qualityBy, qualityCsv } from "@/services/quality";
import { PHASES, findTemplate } from "@/services/templates";
import type { Evaluation } from "@/domain/types";
import { DemoTag, EmptyState, Section } from "./ui-kit";

export const GROUP_OPTS: [string, string][] = [["fase", "Por fase"], ["categoria", "Por categoria"], ["modelo", "Por modelo e versão"]];

/** Aggregated documentation-quality report. Never grouped by instructor or student. */
export function QualityReport({ evals, group, label }: { evals: Evaluation[]; group: string; label: string }) {
  const { repo, state } = useDemo();
  const keyOf = (e: Evaluation) => {
    if (group === "categoria") return `Categoria ${repo.userById(e.studentId)?.category ?? "—"}`;
    if (group === "modelo") { const t = findTemplate(state.templates, e.templateId, e.templateVersion); return t ? `${t.name} · v${t.version}` : "Sem modelo (registo anterior)"; }
    return PHASES.find((p) => p.value === e.phase)?.label ?? "Fase não registada";
  };
  const rows = qualityBy(evals, keyOf);
  return (
    <Section title="Qualidade do registo pedagógico" action={<DemoTag>Dados fictícios</DemoTag>}>
      <p className="mb-3 text-sm text-muted-foreground">{label} · {evals.length} avaliação(ões). Mede apenas se os registos estão completos (observações, plano, modelo). Não compara nem ordena instrutores. Grupos com menos de {MIN_SAMPLE} avaliações têm amostra pequena e não permitem conclusões.</p>
      {rows.length === 0 ? <EmptyState icon={GaugeCircle} title="Sem dados no período" text="Não há avaliações com os filtros escolhidos." /> : <>
        <div className="overflow-x-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Grupo</TableHead><TableHead>Avaliações</TableHead><TableHead>Com observações</TableHead><TableHead>Com plano seguinte</TableHead><TableHead>Com modelo</TableHead><TableHead>Média global</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map((r) => <TableRow key={r.key}><TableCell className="font-medium">{r.key}{r.small && <span className="ml-2 text-xs text-warning-foreground">amostra pequena</span>}</TableCell><TableCell>{r.n}</TableCell><TableCell>{pct(r.withNotes, r.n)}</TableCell><TableCell>{pct(r.withPlan, r.n)}</TableCell><TableCell>{pct(r.withTemplate, r.n)}</TableCell><TableCell>{r.avgOverall ?? "sem dados"}</TableCell></TableRow>)}</TableBody></Table></div>
        <Button className="mt-3" variant="outline" size="sm" onClick={() => downloadCsv("qualidade-agregada-demo.csv", qualityCsv(rows, label))}><Download />Exportar CSV agregado</Button>
      </>}
    </Section>
  );
}
