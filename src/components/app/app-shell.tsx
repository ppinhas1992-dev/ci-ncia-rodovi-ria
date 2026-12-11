import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, FlaskConical, LogOut, Menu, MoreHorizontal, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { demoUserByRole } from "@/data/mock";
import type { Role } from "@/domain/types";
import { useDemo } from "@/services/demo-store";
import { cn } from "@/lib/utils";
import { navByRole, roleHome, roleLabel } from "./navigation";
import { toast } from "sonner";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight leading-tight", className)}>
      Ciência <span className="text-brand-accent">Rodoviária</span>
    </span>
  );
}

function NavList({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <nav className="flex flex-col gap-1" aria-label="Navegação principal">
      {navByRole[role].map((item) => {
        const active = path === item.to || path.startsWith(item.to + "/");
        return (
          <Link key={item.to} to={item.to} onClick={onNavigate}
            className={cn("flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
              active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground")}>
            <item.icon className="h-4 w-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" className="px-2 text-lg text-sidebar-foreground" onClick={onNavigate}><Wordmark /></Link>
      <div className="px-2 text-xs uppercase tracking-wider text-sidebar-foreground/75">Área {roleLabel[role]}</div>
      <NavList role={role} {...(onNavigate ? { onNavigate } : {})} />
      <div className="mt-auto rounded-md border border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
        <FlaskConical className="mb-1 h-4 w-4" aria-hidden />
        Protótipo demonstrativo. Dados e valores fictícios; sem autenticação, pagamentos ou proteção de conteúdos reais.
      </div>
    </div>
  );
}

/** Mobile/tablet bottom bar: first four areas + "Mais" opens the complete menu (no route is hidden). */
function QuickNav({ role, onMore }: { role: Role; onMore: () => void }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const items = navByRole[role].slice(0, 4);
  return (
    <nav aria-label="Acesso rápido" className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {items.map((item) => { const active = path === item.to || path.startsWith(item.to + "/"); return (
          <li key={item.to}><Link to={item.to} aria-current={active ? "page" : undefined} className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium leading-tight focus-visible:outline-2 focus-visible:outline-ring", active ? "text-brand-accent" : "text-muted-foreground")}>
            <item.icon className="h-5 w-5" aria-hidden /><span className="line-clamp-1 text-center">{item.label}</span></Link></li>); })}
        <li><button type="button" onClick={onMore} className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><MoreHorizontal className="h-5 w-5" aria-hidden />Mais</button></li>
      </ul>
    </nav>
  );
}

export function AppShell({ role, title, description, actions, children }: { role: Role; title: string; description?: string | undefined; actions?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { repo, reset } = useDemo();
  const user = repo.userById(demoUserByRole[role]);
  const initials = (user?.name ?? "?").split(" ").map((p) => p[0]).join("").slice(0, 2);
  return (
    <div className="flex min-h-screen w-full bg-background">
        <nav aria-label="Atalhos"><a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow-md">Saltar para o conteúdo</a></nav>
      <aside className="[--brand-accent:oklch(0.8_0.11_245)] hidden w-64 shrink-0 bg-sidebar lg:block"><div className="sticky top-0 h-screen overflow-y-auto"><SidebarBody role={role} /></div></aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="min-h-11 min-w-11 lg:hidden" aria-label="Abrir menu completo"><Menu /></Button></SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sidebar p-0 [--brand-accent:oklch(0.8_0.11_245)] [&>button]:text-sidebar-foreground"><SheetTitle className="sr-only">Menu</SheetTitle><SidebarBody role={role} onNavigate={() => setOpen(false)} /></SheetContent>
          </Sheet>
          <Link to="/" className="text-base lg:hidden"><Wordmark /></Link>
          <span className="ml-1 hidden rounded-full border border-warning/40 bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning-foreground sm:inline">Protótipo demonstrativo</span>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2" >
                  <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{initials}</span>
                  <span className="hidden text-left text-sm leading-tight sm:block"><span className="block font-medium">{user?.name}</span><span className="block text-xs text-muted-foreground">{roleLabel[role]} (demo)</span></span>
                  <span className="sr-only sm:hidden">{user?.name}</span><span className="sr-only"> · perfil e troca de área</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mudar de perfil (demo)</DropdownMenuLabel>
                {(Object.keys(roleHome) as Role[]).map((r) => (
                  <DropdownMenuItem key={r} asChild><Link to={roleHome[r]}>{roleLabel[r]}{r === role ? " · atual" : ""}</Link></DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { reset(); toast.success("Dados de demonstração repostos."); }}><RotateCcw className="h-4 w-4" />Repor dados demo</DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/"><LogOut className="h-4 w-4" />Sair para o início</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:py-8">
          <div className="mb-6 grid gap-3 sm:flex sm:items-end sm:justify-between">
            <div className="min-w-0"><h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
              {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}</div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>
          {children}
        </main>
        <QuickNav role={role} onMore={() => setOpen(true)} />
      </div>
    </div>
  );
}
