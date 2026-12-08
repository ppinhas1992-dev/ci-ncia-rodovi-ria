import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Building2, Euro, Users } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { MiniBars, Section, StatCard } from "@/components/app/ui-kit";
import { useDemo } from "@/services/demo-store";
import { euro } from "@/services/repository";
import { navByRole } from "@/components/app/navigation";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/painel")({ head: () => pageHead("Administração", "Painel global da plataforma."), component: Page });

function Page() {
  const { repo } = useDemo();
  const sales = repo.sales();
  return (
    <AppShell role="admin" title="Painel global" description="Visão geral fictícia da plataforma. Sem acesso a dados reais.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Escolas" value={repo.schools().length} icon={Building2} /><StatCard label="Utilizadores" value={repo.users().length} icon={Users} />
        <StatCard label="Conteúdos" value={repo.contents().length} icon={BookOpen} /><StatCard label="Volume de vendas" value={euro(sales.reduce((a, s) => a + s.amountCents, 0))} icon={Euro} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Section title="Vendas por escola"><MiniBars data={repo.schools().map((e) => ({ label: e.name.split(" ").pop() ?? e.id, value: sales.filter((s) => repo.userById(s.studentId)?.schoolId === e.id).length }))} /></Section>
        <Section title="Gestão"><div className="grid grid-cols-2 gap-2">{navByRole.admin.slice(1).map((n) => <Link key={n.to} to={n.to} className="flex items-center gap-2 rounded-md border p-3 text-sm font-medium hover:border-brand-accent"><n.icon className="h-4 w-4 text-brand-accent" />{n.label}</Link>)}</div></Section>
      </div>
    </AppShell>
  );
}
