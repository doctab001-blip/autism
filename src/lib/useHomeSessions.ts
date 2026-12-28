"use client";

import { weekStorageKey } from "@/data/weekPlans";
import { PATH_STORAGE_KEY } from "@/features/path/usePathState";
import { isWeekState } from "@/features/weeks/weekState";
import type { PathState } from "@/features/path/usePathState";
import { allSessions } from "@/lib/homeSessions";
import { useLocalStorage } from "@/lib/useLocalStorage";

const EMPTY: PathState = { started: false, done: {}, finished: {}, notes: {} };

/** Every dated session from the daily path and both one-week plans. */
export function useHomeSessions() {
  const [path] = useLocalStorage<PathState>(PATH_STORAGE_KEY, EMPTY, isWeekState);
  const [asking] = useLocalStorage<PathState>(weekStorageKey("asking"), EMPTY, isWeekState);
  const [bedtime] = useLocalStorage<PathState>(weekStorageKey("bedtime-screens"), EMPTY, isWeekState);
  const states = [path, asking, bedtime];
  const sessions = allSessions(...states);
  const finished = states.reduce((n, s) => n + Object.keys(s.finished).length, 0);
  /** Days finished before dates were recorded. */
  return { sessions, undated: Math.max(0, finished - sessions.length) };
}
