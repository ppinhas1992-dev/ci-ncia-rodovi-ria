import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Pick } from "@/components/app/admin-kit";
import { DemoTag, EmptyState, Section } from "@/components/app/ui-kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemo } from "@/services/demo-store";
import { AUDIT_LABEL, type AuditAction } from "@/services/audit";
import { filterSearch, oneOf, withParam } from "@/services/url-filters";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/auditoria")({ validateSearch: filterSearch, head: () => pageHead("Auditoria simulada", "Registo local de alterações administrativas."), component: Page });
const OPTS: [string, string][] = [["todos", "Todas as ações"], ...(Object.entries(AUDIT_LABEL) as [AuditAction, string][])];

function Page() {
  const { state } = useDemo(); const sp = Route.useSearch(); const nav = Route.useNavigate();
  const kind = oneOf(sp.estado, OPTS.map(([k]) => k), "todos");
  const rows = [...state.audit].reverse().filter((a) => kind === "todos" || a.action === kind);
  return (
    <AppShell role="admin" title="Auditoria (simulada)" description="Registo local deste navegador. Não é uma auditoria real nem tem valor probatório.">
      <div className="mb-4"><Pick label="Tipo de ação" value={kind} onChange={(v) => void nav({ to: ".", replace: true, search: (p) => withParam(p, "estado", v, "todos") })} options={OPTS} /></div>
      <Section title={`${rows.length} registo(s)`} action={<DemoTag>Local · só acrescenta</DemoTag>}>
        <p className="mb-3 text-xs text-muted-foreground">Guarda o tipo de ação, o identificador da entidade e um resumo, sem nomes nem contactos. Valores de vendas antigas nunca são alterados. Em produção, o registo seria escrito apenas pelo servidor.</p>
        {rows.length === 0 ? <EmptyState icon={History} title="Sem alterações registadas" text="Alterações a conteúdos, preços, estados, comissões, modelos e definições aparecem aqui." /> : (
          <div className="overflow-x-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Quando</TableHead><TableHead>Ação</TableHead><TableHead>Entidade</TableHead><TableHead>Resumo</TableHead></TableRow></TableHeader>
            <TableBody>{rows.map((a) => <TableRow key={a.id}><TableCell className="whitespace-nowrap text-xs">{new Date(a.at).toLocaleString("pt-PT")}</TableCell><TableCell>{AUDIT_LABEL[a.action]}</TableCell><TableCell className="font-mono text-xs">{a.entityId}</TableCell><TableCell className="text-sm">{a.summary}</TableCell></TableRow>)}</TableBody></Table></div>)}
      </Section>
    </AppShell>
  );
}
