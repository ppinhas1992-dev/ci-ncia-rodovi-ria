// Local demo state (in-memory + localStorage). Swap for API-backed repositories in production.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as mock from "@/data/mock";
import type { Lesson, AccessRight, CatalogItem, Evaluation, InstructorLink, PlatformSettings, PracticeRecord, Sale, School, User, Content } from "@/domain/types";
import type { PlanItem } from "./plan";
import { DEFAULT_TEMPLATES, type EvalTemplate } from "./templates";
import type { AuditEntry } from "./audit";
import { createRepository, type Repository } from "./repository";

export interface DemoState {
  practices: PracticeRecord[];
  plans: PlanItem[];
  templates: EvalTemplate[];
  audit: AuditEntry[];
  /** Lessons created via the simulated schedule import (kept apart from the demo lessons). */
  importedLessons: (Lesson & { externalId: string })[];
  schools: School[];
  users: User[];
  contents: Content[];
  catalog: CatalogItem[];
  accessRights: AccessRight[];
  evaluations: Evaluation[];
  instructorLinks: InstructorLink[];
  sales: Sale[];
  settings: PlatformSettings;
}

const initialState = (): DemoState => ({
  practices: [], plans: [], templates: DEFAULT_TEMPLATES, audit: [], importedLessons: [], schools: mock.schools, users: mock.users, contents: mock.contents,
  catalog: mock.catalog, accessRights: mock.accessRights, evaluations: mock.evaluations,
  instructorLinks: mock.instructorLinks, sales: mock.sales, settings: mock.initialSettings,
});

const KEY = "cr-demo-state-v1";

interface Ctx { state: DemoState; repo: Repository; update: (fn: (s: DemoState) => DemoState) => void; reset: () => void; }
const DemoContext = createContext<Ctx | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setState({ ...initialState(), ...(JSON.parse(raw) as Partial<DemoState>) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(state)); }, [state, loaded]);
  const update = useCallback((fn: (s: DemoState) => DemoState) => setState(fn), []);
  const reset = useCallback(() => { localStorage.removeItem(KEY); setState(initialState()); }, []);
  const repo = useMemo(() => createRepository(state), [state]);
  return <DemoContext.Provider value={{ state, repo, update, reset }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoStoreProvider");
  return ctx;
}
