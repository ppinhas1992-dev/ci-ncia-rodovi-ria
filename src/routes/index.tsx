import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, GraduationCap, ShieldCheck, UserRound } from "lucide-react";
import { Wordmark } from "@/components/app/app-shell";
import { roleHome } from "@/components/app/navigation";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("Escolha um perfil de demonstração", "Protótipo navegável da plataforma de formação: áreas de aluno, instrutor, escola e administração."),
  component: Index,
});

const profiles = [
  { role: "aluno" as const, icon: UserRound, title: "Aluno", text: "Próximas aulas, biblioteca de manuais, vídeos, testes de código e progresso." },
  { role: "instrutor" as const, icon: GraduationCap, title: "Instrutor", text: "Alunos, fichas pedagógicas, avaliações de aula e área comercial." },
  { role: "escola" as const, icon: Building2, title: "Escola", text: "Instrutores, alunos, atribuições e indicadores agregados." },
  { role: "admin" as const, icon: ShieldCheck, title: "Administração", text: "Escolas, utilizadores, conteúdos, catálogo, vendas e definições." },
];

function Index() {
  return (
    <div className="min-h-screen bg-sidebar text-sidebar-foreground">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-10 sm:py-16">
        <Wordmark className="text-2xl" />
        <p className="mt-1 text-sm text-sidebar-foreground/70">Plataforma de Formação</p>
        <h1 className="mt-10 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Formação rodoviária ligada entre alunos, instrutores e escolas.</h1>
        <p className="mt-4 max-w-2xl text-sidebar-foreground/80">Escolha um perfil para explorar o protótipo. Não há login: é apenas uma demonstração com dados fictícios.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {profiles.map((p) => (
            <Link key={p.role} to={roleHome[p.role]} className="group flex gap-4 rounded-xl bg-card p-5 text-card-foreground shadow-sm ring-1 ring-sidebar-border transition hover:ring-2 hover:ring-sidebar-primary focus-visible:outline-2 focus-visible:outline-sidebar-primary">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary"><p.icon className="h-6 w-6" aria-hidden /></span>
              <div className="min-w-0 flex-1"><div className="flex items-center justify-between font-semibold">Entrar como {p.title}<ArrowRight className="h-4 w-4 text-brand-accent transition group-hover:translate-x-1" /></div>
                <p className="mt-1 text-sm text-muted-foreground">{p.text}</p></div>
            </Link>
          ))}
        </div>
        <p className="mt-auto pt-12 text-xs text-sidebar-foreground/60">Protótipo demonstrativo. Sem autenticação, pagamentos, proteção de conteúdos ou dados reais. Projeto independente do site cienciarodoviaria.pt.</p>
      </div>
    </div>
  );
}
