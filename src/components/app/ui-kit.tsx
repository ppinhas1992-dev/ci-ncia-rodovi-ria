import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function DemoTag({ children = "Fictício" }: { children?: ReactNode }) {
  return <span className="inline-flex items-center rounded border border-warning/40 bg-card bg-linear-to-r from-warning/15 to-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning-foreground">{children}</span>;
}

export function StatCard({ label, value, icon: Icon, hint, fictitious = true }: { label: string; value: ReactNode; icon: LucideIcon; hint?: string; fictitious?: boolean }) {
  return (
    <Card><CardContent className="flex items-start gap-3 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-primary"><Icon className="h-5 w-5" aria-hidden /></span>
      <div className="min-w-0"><div className="flex items-center gap-2 text-xs text-muted-foreground">{label}{fictitious && <DemoTag />}</div>
        <div className="text-xl font-semibold text-foreground">{value}</div>{hint && <div className="text-xs text-muted-foreground">{hint}</div>}</div>
    </CardContent></Card>
  );
}

export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={className}><CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
      <CardTitle className="text-base">{title}</CardTitle>{action}</CardHeader>
      <CardContent>{children}</CardContent></Card>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed p-8 text-center">
      <Icon className="mb-2 h-8 w-8 text-muted-foreground" aria-hidden /><p className="font-medium">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}{action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** 0–5 score bar. */
export function ScoreBar({ label, value, max = 5 }: { label: string; value: number; max?: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div><div className="mb-1 flex justify-between gap-2 text-sm"><span className="min-w-0 truncate">{label}</span><span className="shrink-0 font-medium">{value}/{max}</span></div>
      <div className="h-2 rounded-full bg-muted" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
        <div className={cn("h-2 rounded-full", pct >= 70 ? "bg-success" : pct >= 40 ? "bg-brand-accent" : "bg-warning")} style={{ width: `${pct}%` }} /></div></div>
  );
}

/** Simple vertical bar chart in CSS. */
export function MiniBars({ data, format = String }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-40 items-end gap-2" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[11px] text-muted-foreground">{format(d.value)}</span>
          <div className="w-full rounded-t bg-brand-accent/80" style={{ height: `${(d.value / max) * 100}%`, minHeight: 2 }} />
          <span className="text-[11px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ tone, children }: { tone: "ok" | "info" | "warn" | "muted"; children: ReactNode }) {
  const map = { ok: "bg-success/15 text-success", info: "bg-brand-soft text-primary", warn: "bg-warning/15 text-warning-foreground", muted: "bg-muted text-muted-foreground" };
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", map[tone])}>{children}</span>;
}
