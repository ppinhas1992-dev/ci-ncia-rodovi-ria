import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRightLeft, ClipboardCheck } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { EvaluationList, LessonTable, StudentProgress } from "@/components/app/student-views";
import { DemoTag, Section } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { users } from "@/data/mock";
import { useDemo } from "@/services/demo-store";
import { fmtDate } from "@/services/repository";
import { pageHead } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/instrutor/aluno/$id")({
  loader: ({ params }) => { const u = users.find((x) => x.id === params.id && x.role === "aluno"); if (!u) throw notFound(); return { name: u.name }; },
  head: ({ loaderData }) => pageHead(loaderData ? `Ficha de ${loaderData.name}` : "Ficha do aluno", "Ficha pedagógica do aluno."),
  notFoundComponent: () => <div className="p-10 text-center">Aluno não encontrado. <Link to="/instrutor/alunos" className="underline">Voltar</Link></div>,
  errorComponent: () => <div className="p-10 text-center">Não foi possível abrir a ficha.</div>,
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  const { repo } = useDemo();
  const s = repo.userById(id);
  return (
    <AppShell role="instrutor" title={s?.name ?? "Aluno"} description={`Ficha pedagógica · Categoria ${s?.category ?? "—"} · ${repo.schoolById(s?.schoolId)?.name ?? ""}`}
      actions={<><Button asChild variant="outline" size="sm"><Link to="/instrutor/alunos"><ArrowLeft />Alunos</Link></Button><Button asChild size="sm"><Link to="/instrutor/avaliacao" search={{ aluno: id }}><ClipboardCheck />Avaliar aula</Link></Button></>}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Progresso por competência"><StudentProgress studentId={id} /></Section>
        <Section title="Histórico de instrutores" action={<DemoTag>Ilustrativo</DemoTag>}>
          <ol className="space-y-2 text-sm">{repo.linkHistory(id).map((l) => (
            <li key={l.id} className="rounded-md border p-2.5"><p className="font-medium">{repo.userById(l.instructorId)?.name}{!l.to && " · atual"}</p><p className="text-xs text-muted-foreground">{fmtDate(l.from)} → {l.to ? fmtDate(l.to) : "presente"}{l.reason ? ` · ${l.reason}` : ""}</p></li>))}</ol>
          <p className="mt-3 text-xs text-muted-foreground">A mudança de instrutor não altera a atribuição comercial de vendas anteriores.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("Pedido de transferência ilustrativo — nenhum pedido foi enviado.")}><ArrowRightLeft />Pedir transferência (ilustrativo)</Button>
        </Section>
        <Section title="Aulas"><LessonTable studentId={id} /></Section>
        <Section title="Avaliações"><EvaluationList studentId={id} /></Section>
      </div>
    </AppShell>
  );
}
