import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, History, RotateCcw, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { DemoTag, EmptyState, Section } from "@/components/app/ui-kit";
import { Pick } from "@/components/app/admin-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useDemo } from "@/services/demo-store";
import { buildSession, scoreOf, wrongIds, useQuizResults, type QuizAnswer } from "@/services/quiz";
import type { LicenseCategory, QuizQuestion } from "@/domain/types";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/aluno/testes")({ head: () => pageHead("Testes de código", "Treino com perguntas exemplificativas, revisão de erros e resultados locais."), component: Page });

type Cat = LicenseCategory | "todas"; type Mode = "treino" | "erradas";

function Page() {
  const { repo } = useDemo(); const bank = repo.quiz(); const results = useQuizResults();
  const [cat, setCat] = useState<Cat>("todas"); const [mode, setMode] = useState<Mode>("treino");
  const [session, setSession] = useState<QuizQuestion[] | null>(null); const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [pick, setPick] = useState<number | null>(null); const [done, setDone] = useState(false);
  const preview = buildSession(bank, cat, mode, results.list); const wrongCount = wrongIds(results.list).size;
  const i = answers.length - (pick !== null ? 1 : 0); const q = session?.[i];
  const start = () => { setSession(preview); setAnswers([]); setPick(null); setDone(false); };
  const choose = (idx: number) => { if (!q || pick !== null) return; setPick(idx); setAnswers([...answers, { questionId: q.id, pick: idx, correct: idx === q.correct }]); };
  const next = () => {
    if (!session) return;
    if (answers.length >= session.length) { results.save({ id: `r-${Date.now()}`, at: new Date().toISOString(), category: cat, mode, answers }); setDone(true); }
    setPick(null);
  };
  const s = scoreOf(answers);
  return (
    <AppShell role="aluno" title="Testes de código" description="Treino com perguntas genéricas exemplificativas. Não são perguntas oficiais nem validadas pelo IMT.">
      <div className="mx-auto grid max-w-3xl gap-6">
        {!session ? (
          <Section title="Novo treino" action={<DemoTag>Conteúdo exemplificativo</DemoTag>}>
            <div className="grid gap-3 sm:grid-cols-[auto_auto_1fr] sm:items-center">
              <Pick label="Categoria" value={cat} onChange={(v) => setCat(v as Cat)} options={[["todas", "Todas as categorias"], ["A", "Categoria A"], ["B", "Categoria B"], ["C", "Categoria C"]]} />
              <Pick label="Modo" value={mode} onChange={(v) => setMode(v as Mode)} options={[["treino", "Treino completo"], ["erradas", `Rever erradas (${wrongCount})`]]} />
              <Button className="min-h-11 sm:justify-self-end" disabled={!preview.length} onClick={start}>Começar · {preview.length} pergunta(s)</Button>
            </div>
            {!preview.length && <p className="mt-3 text-sm text-muted-foreground">{mode === "erradas" ? "Sem perguntas erradas para rever nesta categoria." : "Sem perguntas de exemplo nesta categoria."}</p>}
          </Section>
        ) : done ? (
          <Card><CardContent className="space-y-4 p-6">
            <div className="text-center"><p className="text-4xl font-bold">{s.right}/{s.total}</p><p className="mt-1 text-sm text-muted-foreground">Resultado guardado apenas neste navegador. Não tem valor oficial.</p></div>
            <h2 className="font-semibold">Revisão das respostas</h2>
            <ol className="space-y-2">{session.map((qq, k) => { const a = answers[k]; return (
              <li key={qq.id} className={cn("rounded-md border p-3 text-sm", a?.correct ? "border-success/50" : "border-destructive/50")}>
                <p className="flex gap-2 font-medium">{a?.correct ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-label="Certa" /> : <XCircle className="h-4 w-4 shrink-0 text-destructive" aria-label="Errada" />}{qq.question}</p>
                {!a?.correct && <p className="mt-1">A sua resposta: {a ? qq.options[a.pick] : "—"}</p>}
                <p className="mt-1">Resposta correta: <strong>{qq.options[qq.correct]}</strong></p>
                <p className="mt-1 text-muted-foreground">{qq.explanation}</p></li>); })}</ol>
            <div className="flex flex-wrap gap-2"><Button onClick={start}><RotateCcw />Repetir</Button><Button variant="outline" onClick={() => setSession(null)}>Escolher outro treino</Button></div>
          </CardContent></Card>
        ) : q ? (
          <Card><CardContent className="space-y-4 p-6">
            <Progress value={(answers.length / session.length) * 100} aria-label="Progresso do treino" />
            <p className="text-xs text-muted-foreground">Pergunta {i + 1} de {session.length} · Categoria {q.category} · exemplo</p>
            <h2 className="text-lg font-semibold" id="q-title">{q.question}</h2>
            <div className="space-y-2" role="radiogroup" aria-labelledby="q-title">
              {q.options.map((o, idx) => { const show = pick !== null; const good = idx === q.correct; return (
                <button key={o} type="button" role="radio" aria-checked={pick === idx} disabled={show} onClick={() => choose(idx)}
                  className={cn("flex min-h-11 w-full items-center gap-2 rounded-md border p-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring", show && good && "border-success bg-success/10", show && pick === idx && !good && "border-destructive bg-destructive/10")}>
                  {show && good && <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />}{show && pick === idx && !good && <XCircle className="h-4 w-4 text-destructive" aria-hidden />}{o}</button>); })}
            </div>
            {pick !== null && <div role="status" className="rounded-md bg-muted p-3 text-sm"><strong>{pick === q.correct ? "Correto." : "Incorreto."}</strong> {q.explanation}</div>}
            <div className="flex justify-between gap-2"><Button variant="ghost" onClick={() => setSession(null)}>Sair</Button><Button disabled={pick === null} onClick={next}>{answers.length >= session.length ? "Ver resultado" : "Seguinte"}</Button></div>
          </CardContent></Card>
        ) : null}

        <Section title="Resultados anteriores" action={results.list.length ? <Button size="sm" variant="ghost" onClick={results.clear}><Trash2 />Apagar</Button> : <DemoTag>Uso local</DemoTag>}>
          {results.list.length ? <ul className="divide-y">{[...results.list].reverse().slice(0, 8).map((r) => { const sc = scoreOf(r.answers); return (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span>{new Date(r.at).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })} · {r.mode === "erradas" ? "Revisão" : "Treino"} · {r.category === "todas" ? "todas" : `cat. ${r.category}`}</span><strong>{sc.right}/{sc.total}</strong></li>); })}</ul>
            : <EmptyState icon={History} title="Sem resultados" text="Os treinos concluídos aparecem aqui, guardados só neste navegador." />}
        </Section>
      </div>
    </AppShell>
  );
}
