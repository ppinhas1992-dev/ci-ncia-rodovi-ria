import { BarChart3, BookOpen, Building2, ClipboardCheck, GraduationCap, History, LayoutDashboard, Library, PlayCircle, Settings, ShoppingBag, Tags, Users, Wallet, type LucideIcon, GaugeCircle, Upload } from "lucide-react";
import type { Role } from "@/domain/types";

export interface NavItem { to: string; label: string; icon: LucideIcon; }
export const roleLabel: Record<Role, string> = { aluno: "Aluno", instrutor: "Instrutor", escola: "Escola", admin: "Administração" };
export const roleHome: Record<Role, string> = { aluno: "/aluno/painel", instrutor: "/instrutor/painel", escola: "/escola/painel", admin: "/admin/painel" };

export const navByRole: Record<Role, NavItem[]> = {
  aluno: [
    { to: "/aluno/painel", label: "Painel", icon: LayoutDashboard },
    { to: "/aluno/biblioteca", label: "Biblioteca", icon: Library },
    { to: "/aluno/videos", label: "Vídeos", icon: PlayCircle },
    { to: "/aluno/testes", label: "Testes de código", icon: GraduationCap },
    { to: "/aluno/historico", label: "Aulas e progresso", icon: History },
    { to: "/aluno/compras", label: "Compras", icon: ShoppingBag },
  ],
  instrutor: [
    { to: "/instrutor/painel", label: "Painel", icon: LayoutDashboard },
    { to: "/instrutor/alunos", label: "Alunos", icon: Users },
    { to: "/instrutor/avaliacao", label: "Nova avaliação", icon: ClipboardCheck },
    { to: "/instrutor/comercial", label: "Área comercial", icon: Wallet },
  ],
  escola: [
    { to: "/escola/painel", label: "Painel", icon: LayoutDashboard },
    { to: "/escola/instrutores", label: "Instrutores", icon: GraduationCap },
    { to: "/escola/alunos", label: "Alunos", icon: Users },
    { to: "/escola/qualidade", label: "Qualidade pedagógica", icon: GaugeCircle },
    { to: "/escola/importar", label: "Importar horários", icon: Upload },
  ],
  admin: [
    { to: "/admin/painel", label: "Painel global", icon: LayoutDashboard },
    { to: "/admin/escolas", label: "Escolas", icon: Building2 },
    { to: "/admin/utilizadores", label: "Utilizadores", icon: Users },
    { to: "/admin/conteudos", label: "Biblioteca e conteúdos", icon: BookOpen },
    { to: "/admin/catalogo", label: "Catálogo e preços", icon: Tags },
    { to: "/admin/vendas", label: "Vendas e relatórios", icon: BarChart3 },
    { to: "/admin/modelos", label: "Modelos de avaliação", icon: ClipboardCheck },
    { to: "/admin/qualidade", label: "Qualidade pedagógica", icon: GaugeCircle },
    { to: "/admin/auditoria", label: "Auditoria (simulada)", icon: History },
    { to: "/admin/definicoes", label: "Definições", icon: Settings },
  ],
};
