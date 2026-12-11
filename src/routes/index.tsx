import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, FlaskConical, GraduationCap, ShieldCheck, UserRound } from "lucide-react";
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
    <main className="relative min-h-screen overflow-hidden bg-sidebar text-sidebar-foreground [--brand-accent:oklch(0.8_0.11_245)]">
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[46rem] -translate-x-1/2 rounded-full bg-brand-accent/15 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-8 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Wordmark className="text-2xl" />
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-sidebar-foreground/60">Plataforma de Formação</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sidebar-border px-3 py-1 text-xs font-medium text-sidebar-foreground/80">
            <FlaskConical className="h-3.5 w-3.5 text-brand-accent" aria-hidden />
            Protótipo demonstrativo
          </span>
        </header>

        <section className="mt-12 sm:mt-16">
          <p className="text-sm font-medium text-brand-accent">Demonstração sem login</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">A tua formação, num só lugar.</h1>
          <p className="mt-4 max-w-2xl text-base text-sidebar-foreground/80 sm:text-lg">
            Alunos, instrutores e escolas no mesmo sistema: manuais, vídeos, testes, aulas, avaliações e acompanhamento do progresso.
          </p>
          <p className="mt-4 max-w-2xl text-sm text-sidebar-foreground/60">
            Escolha um perfil para explorar o protótipo. Não há login e todos os dados são fictícios; pode trocar de perfil a qualquer momento no menu do perfil.
          </p>
        </section>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5">
          {profiles.map((p) => (
            <Link
              key={p.role}
              to={roleHome[p.role]}
              className="group flex flex-col rounded-xl bg-card p-5 text-card-foreground shadow-sm ring-1 ring-sidebar-border transition hover:-translate-y-0.5 hover:shadow-md hover:ring-2 hover:ring-sidebar-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-primary sm:p-6"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                <p.icon className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              <span className="mt-5 flex items-center gap-2 border-t border-sidebar-border pt-4 text-sm font-medium text-primary">
                Entrar como {p.title}
                <ArrowRight className="ml-auto h-4 w-4 text-brand-accent transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-auto pt-12 text-xs leading-relaxed text-sidebar-foreground/60">
          Protótipo demonstrativo. Sem autenticação, pagamentos, proteção de conteúdos ou dados reais. Saldos, preços e estatísticas são fictícios.
          Projeto independente do site cienciarodoviaria.pt.
        </p>
      </div>
    </main>
  );
}
