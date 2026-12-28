/** How "Right now" activities went ("homepath.tried.v1"). Stored in this browser only. */
import { ACTIVITIES, NEEDS, type Activity } from "@/data/activities";

export type Outcome = "helped" | "partly" | "no";

export interface Tried {
  helped: number;
  partly: number;
  no: number;
  /** ISO date (yyyy-mm-dd) of the last try. */
  last: string;
  /** The parent’s latest quick note. Added later, so older data has none. */
  note?: string;
}

export type TriedState = Record<string, Tried>;

export const TRIED_KEY = "homepath.tried.v1";
export const EMPTY_TRIED: TriedState = {};

export function isTriedState(v: unknown): v is TriedState {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    Object.values(v).every(
      (t) =>
        typeof t === "object" &&
        t !== null &&
        typeof (t as Tried).helped === "number" &&
        typeof (t as Tried).partly === "number" &&
        typeof (t as Tried).no === "number" &&
        typeof (t as Tried).last === "string",
    )
  );
}

export function addOutcome(state: TriedState, id: string, outcome: Outcome, today: string, note?: string): TriedState {
  const old = state[id] ?? { helped: 0, partly: 0, no: 0, last: today };
  return { ...state, [id]: { ...old, [outcome]: old[outcome] + 1, last: today, ...(note ? { note } : {}) } };
}

/** Activities that have helped at least once, the most often helpful first. */
export function workedForUs(state: TriedState): { activity: Activity; tried: Tried }[] {
  return ACTIVITIES.filter((a) => (state[a.id]?.helped ?? 0) > 0)
    .map((activity) => ({ activity, tried: state[activity.id] }))
    .sort((a, b) => b.tried.helped - a.tried.helped || b.tried.last.localeCompare(a.tried.last));
}

export function triedLine(activity: Activity, t: Tried): string {
  const need = NEEDS.find((n) => n.id === activity.need)?.label ?? "";
  const total = t.helped + t.partly + t.no;
  return `${activity.title} (${need.toLowerCase()}): helped ${t.helped} of ${total}`;
}
