"use client";

import { useCallback } from "react";
import { FEEL_STEADY, type PathDay } from "@/data/paths";
import type { HomeSession } from "@/lib/homeSessions";
import { useLocalStorage } from "@/lib/useLocalStorage";

/**
 * Progress through the goal path. Stored in this browser only.
 * The current day advances when the parent finishes a day, not by the calendar,
 * so a missed day never counts as a failure.
 */

export interface PathState {
  started: boolean;
  /** Keys like "3:followLead" for practices marked done. */
  done: Record<string, boolean>;
  /** Day numbers the parent has finished. */
  finished: Record<string, boolean>;
  /** Free-text note per day. */
  notes: Record<string, string>;
  /** Dated record of finished days. Added later, so older data has none. */
  sessions?: HomeSession[];
}

const EMPTY: PathState = { started: false, done: {}, finished: {}, notes: {} };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isPathState(v: unknown): v is PathState {
  if (!isRecord(v)) return false;
  return (
    typeof v.started === "boolean" &&
    isRecord(v.done) &&
    isRecord(v.finished) &&
    isRecord(v.notes)
  );
}

export const PATH_STORAGE_KEY = "homepath.path.feel-steady.v1";

export function usePathState() {
  const [state, setState, reset] = useLocalStorage<PathState>(PATH_STORAGE_KEY, EMPTY, isPathState);

  const start = useCallback(() => setState((p) => ({ ...p, started: true })), [setState]);

  const togglePractice = useCallback(
    (day: number, practiceId: string) =>
      setState((p) => {
        const key = `${day}:${practiceId}`;
        const done = { ...p.done };
        if (done[key]) delete done[key];
        else done[key] = true;
        return { ...p, done };
      }),
    [setState],
  );

  const setNote = useCallback(
    (day: number, text: string) =>
      setState((p) => ({ ...p, notes: { ...p.notes, [String(day)]: text } })),
    [setState],
  );

  const finishDay = useCallback(
    (day: number, title: string, feeling?: string) =>
      setState((p) => ({
        ...p,
        finished: { ...p.finished, [String(day)]: true },
        sessions: [
          ...(p.sessions ?? []).filter((s) => s.day !== day),
          { at: new Date().toISOString(), plan: "feel-steady", day, title, ...(feeling ? { feeling } : {}) },
        ],
      })),
    [setState],
  );

  const reopenDay = useCallback(
    (day: number) =>
      setState((p) => {
        const finished = { ...p.finished };
        delete finished[String(day)];
        return { ...p, finished, sessions: (p.sessions ?? []).filter((s) => s.day !== day) };
      }),
    [setState],
  );

  const currentDay = FEEL_STEADY.days.find((d) => !state.finished[String(d.day)]) ?? null;

  return { state, start, togglePractice, setNote, finishDay, reopenDay, reset, currentDay };
}

export function allCoreDone(day: PathDay, done: Record<string, boolean>): boolean {
  return day.core.every((id) => done[`${day.day}:${id}`]);
}
