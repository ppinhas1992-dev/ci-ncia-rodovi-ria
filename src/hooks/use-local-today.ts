import { useEffect, useState } from "react";
/** Local calendar date (YYYY-MM-DD), computed client-side only to avoid SSR/timezone mismatch. */
export function useLocalToday() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(new Date().toLocaleDateString("sv-SE")), []);
  return today;
}
