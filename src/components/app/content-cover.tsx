import { BookOpen, Lock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  A: "from-[oklch(0.32_0.09_255)] to-[oklch(0.5_0.15_230)]",
  B: "from-[oklch(0.24_0.07_260)] to-[oklch(0.48_0.17_255)]",
  C: "from-[oklch(0.28_0.07_200)] to-[oklch(0.5_0.12_165)]",
};

/** Capa tipográfica original em CSS (sem imagens). */
export function ContentCover({ title, category, type, locked, progress, className }: { title: string; category: string; type: "manual" | "video" | string; locked?: boolean | undefined; progress?: number | undefined; className?: string }) {
  const Icon = type === "video" ? PlayCircle : BookOpen;
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-linear-to-br text-primary-foreground", tones[category] ?? tones["B"], type === "video" ? "aspect-video" : "aspect-[3/4]", className)}>
      <div aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full border-[10px] border-primary-foreground/10" />
      <div aria-hidden className="absolute bottom-0 left-0 h-1/3 w-full bg-[repeating-linear-gradient(90deg,transparent_0_18px,color-mix(in_oklab,currentColor_12%,transparent)_18px_30px)] [mask-image:linear-gradient(to_top,black,transparent)]" />
      <div className="relative flex h-full flex-col justify-between p-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest opacity-80"><span>Cat. {category}</span><Icon className="h-4 w-4" aria-hidden /></div>
        <p className={cn("font-bold leading-tight", type === "video" ? "text-sm" : "text-base")}>{title}</p>
      </div>
      {locked && <div className="absolute inset-0 flex items-center justify-center bg-foreground/45"><span className="flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-foreground"><Lock className="h-3 w-3" />Bloqueado</span></div>}
      {progress !== undefined && progress > 0 && <div className="absolute inset-x-0 bottom-0 h-1 bg-primary-foreground/25"><div className="h-full bg-success" style={{ width: `${Math.min(100, progress)}%` }} /></div>}
    </div>
  );
}
