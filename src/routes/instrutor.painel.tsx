import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, ClipboardCheck, Users, Wallet } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Section, StatCard } from "@/components/app/ui-kit";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/services/demo-store";
import { euro, fmtDateTime } from "@/services/repository";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/instrutor/painel")({ head: () => pageHead("Painel do instrutor", "Resumo de alunos, aulas e vendas."), component: Page });
const ME = "i1";

function Page() {
  const { repo } = useDemo();
  const students = repo.studentsOfInstructor(ME);
  const upcoming = repo.lessonsFor({ instructorId: ME }).filter((l) => l.status === "agendada");
  const pending = repo.salesAttributedTo(ME).filter((s) => s.commissionStatus !== "paga (exemplo)").reduce((a, s) => a + s.commissionCents, 0);
  return (
    <AppShell role="instrutor" title="Painel do instrutor" description={repo.schoolById(repo.userById(ME)?.schoolId)?.name} actions={<Button asChild><Link to="/instrutor/avaliacao" search={{}}><ClipboardCheck />Nova avaliação</Link></Button>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Alunos atuais" value={students.length} icon={Users} />
        <StatCard label="Aulas agendadas" value={upcoming.length} icon={CalendarClock} />
        <StatCard label="Comissões por validar/pagar" value={euro(pending)} icon={Wallet} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Próximas aulas">
          <ul className="divide-y">{upcoming.map((l) => <li key={l.id} className="py-2.5 text-sm"><p className="font-medium">{fmtDateTime(l.date)}</p><p className="text-muted-foreground">{repo.userById(l.studentId)?.name} · {l.topic}</p></li>)}</ul>
        </Section>
        <Section title="Alunos" action={<Button asChild size="sm" variant="outline"><Link to="/instrutor/alunos">Ver todos</Link></Button>}>
          <ul className="divide-y">{students.map((s) => <li key={s.id}><Link to="/instrutor/aluno/$id" params={{ id: s.id }} className="flex justify-between py-2.5 text-sm hover:text-brand-accent"><span className="font-medium">{s.name}</span><span className="text-muted-foreground">Cat. {s.category}</span></Link></li>)}</ul>
        </Section>
      </div>
    </AppShell>
  );
}
