// Filter state kept in the URL. Values are validated against the allowed options in each page.
import { z } from "zod";

// The router parses "30" as a number, so numbers are accepted and turned back into strings.
const param = z.preprocess((v) => (typeof v === "number" ? String(v) : v), z.string().optional()).catch(undefined);
export const filterSearch = z.object({ periodo: param, escola: param, categoria: param, estado: param, instrutor: param, q: param, grupo: param });
export type FilterSearch = z.infer<typeof filterSearch>;
export const CATEGORY_KEYS = ["todas", "A", "B", "C"] as const;

/** Returns the value when allowed, otherwise the fallback (unknown or tampered params never filter). */
export function oneOf(value: string | undefined, allowed: readonly string[], fallback: string): string {
  return value !== undefined && allowed.includes(value) ? value : fallback;
}

/** Sets one param, dropping it when it equals the default so URLs stay short. */
export function withParam(prev: FilterSearch, key: keyof FilterSearch, value: string, fallback: string): FilterSearch {
  const next: FilterSearch = { ...prev };
  delete next[key];
  if (value !== fallback && value.trim() !== "") next[key] = value.slice(0, 80);
  return next;
}
