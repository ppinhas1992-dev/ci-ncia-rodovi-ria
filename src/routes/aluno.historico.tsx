import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/app-shell";
import { EvaluationList, LessonTable, StudentPracticeHistory, StudentProgress } from "@/components/app/student-views";
import { DemoTag, Section } from "@/components/app/ui-kit";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/historico")({ head: () => pageHead("Aulas e progresso", "Histórico de aulas, avaliações e progresso por competência."), component: Page });

function Page() {
  return (
    <AppShell role="aluno" title="Aulas e progresso" description="Histórico fictício de aulas e avaliações.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Progresso por competência"><StudentProgress studentId="s1" /></Section>
        <Section title="Aulas"><LessonTable studentId="s1" /></Section>
      </div>
      <Section title="Avaliações" className="mt-4"><EvaluationList studentId="s1" /></Section>
      <Section title="Percursos de aulas práticas" className="mt-4" action={<DemoTag>Sem localização real</DemoTag>}><StudentPracticeHistory studentId="s1" /></Section>
    </AppShell>
  );
}
