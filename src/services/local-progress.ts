import { useEffect, useState } from "react";

/** Uso local do navegador (não são dados demo): último conteúdo aberto e página lida por conteúdo. */
const KEY = "cr-demo-progress";
export type LocalProgress = { lastId?: string; pages: Record<string, number> };

function read(): LocalProgress {
  if (typeof window === "undefined") return { pages: {} };
  try { return { pages: {}, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") }; } catch { return { pages: {} }; }
}

export function saveOpened(id: string, page?: number) {
  if (typeof window === "undefined") return;
  const cur = read();
  const next: LocalProgress = { lastId: id, pages: page === undefined ? cur.pages : { ...cur.pages, [id]: Math.max(cur.pages[id] ?? 0, page) } };
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearLocalProgress() { if (typeof window !== "undefined") window.localStorage.removeItem(KEY); }

export function useLocalProgress() {
  const [p, setP] = useState<LocalProgress>({ pages: {} });
  useEffect(() => setP(read()), []);
  return [p, () => { clearLocalProgress(); setP({ pages: {} }); }] as const;
}
