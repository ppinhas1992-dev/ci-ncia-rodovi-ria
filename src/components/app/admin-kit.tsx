import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: ReactNode }) {
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}{error && <p className="text-xs text-destructive" role="alert">{error}</p>}</div>;
}

export function Pick({ value, onChange, label, options, className = "w-full sm:w-44" }: { value: string; onChange: (v: string) => void; label: string; options: [string, string][]; className?: string }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger className={className} aria-label={label}><SelectValue /></SelectTrigger><SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>;
}

export const PERIOD_OPTS: [string, string][] = [["todos", "Todo o período"], ["365", "Últimos 12 meses"], ["90", "Últimos 90 dias"], ["30", "Últimos 30 dias"]];
