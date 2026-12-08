import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useDemo } from "@/services/demo-store";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/testes")({ head: () => pageHead("Testes de código", "Perguntas exemplificativas com feedback."), component: Page });

function Page() {
  const { repo } = useDemo();
  const qs = repo.quiz();
  const [i, setI] = useState(0); const [pick, setPick] = useState<number | null>(null); const [right, setRight] = useState(0); const [done, setDone] = useState(false);
  const q = qs[i];
  const restart = () => { setI(0); setPick(null); setRight(0); setDone(false); };
  return (
    <AppShell role="aluno" title="Testes de código" description="Perguntas genéricas exemplificativas — não são perguntas oficiais de exame.">
      <div className="mx-auto max-w-2xl">
        <Progress value={((done ? qs.length : i) / qs.length) * 100} className="mb-4" aria-label="Progresso do teste" />
        {done || !q ? (
          <Card><CardContent className="p-8 text-center"><p className="text-4xl font-bold">{right}/{qs.length}</p><p className="mt-2 text-muted-foreground">{right >= qs.length - 1 ? "Excelente resultado!" : "Continue a praticar."} Resultado não guardado (demo).</p><Button className="mt-6" onClick={restart}><RotateCcw />Repetir teste</Button></CardContent></Card>
        ) : (
          <Card><CardContent className="space-y-4 p-6">
            <p className="text-xs text-muted-foreground">Pergunta {i + 1} de {qs.length}</p>
            <h2 className="text-lg font-semibold">{q.question}</h2>
            <div className="space-y-2" role="radiogroup">
              {q.options.map((o, idx) => { const show = pick !== null; const good = idx === q.correct; return (
                <button key={o} role="radio" aria-checked={pick === idx} disabled={show} onClick={() => { setPick(idx); if (good) setRight(right + 1); }}
                  className={cn("flex w-full items-center gap-2 rounded-md border p-3 text-left text-sm", show && good && "border-success bg-success/10", show && pick === idx && !good && "border-destructive bg-destructive/10")}>
                  {show && good && <CheckCircle2 className="h-4 w-4 text-success" />}{show && pick === idx && !good && <XCircle className="h-4 w-4 text-destructive" />}{o}</button>); })}
            </div>
            {pick !== null && <div className="rounded-md bg-muted p-3 text-sm"><strong>{pick === q.correct ? "Correto." : "Incorreto."}</strong> {q.explanation}</div>}
            <div className="flex justify-end"><Button disabled={pick === null} onClick={() => { if (i + 1 >= qs.length) setDone(true); else { setI(i + 1); setPick(null); } }}>{i + 1 >= qs.length ? "Ver resultado" : "Seguinte"}</Button></div>
          </CardContent></Card>
        )}
      </div>
    </AppShell>
  );
}
