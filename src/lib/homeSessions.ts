/** Finished daily and weekly-plan sessions, kept inside each plan’s saved state. */
export interface HomeSession {
  at: string; // ISO timestamp when the day was finished
  plan: string;
  day: number;
  title: string;
  feeling?: string;
}

type WithSessions = { sessions?: HomeSession[] } | null | undefined;

const isSession = (s: unknown): s is HomeSession =>
  typeof s === "object" &&
  s !== null &&
  typeof (s as HomeSession).at === "string" &&
  typeof (s as HomeSession).title === "string" &&
  typeof (s as HomeSession).day === "number";

/** Oldest first. Anything malformed is skipped. */
export function allSessions(...states: WithSessions[]): HomeSession[] {
  return states
    .flatMap((s) => (Array.isArray(s?.sessions) ? s.sessions.filter(isSession) : []))
    .sort((a, b) => a.at.localeCompare(b.at));
}

export const FEELING_LABELS = ["Enjoyed it", "It was OK", "It was hard"] as const;

export const feelingCounts = (sessions: HomeSession[]) =>
  FEELING_LABELS.map((label) => ({ label: label as string, value: sessions.filter((s) => s.feeling === label).length }))
    .filter((p) => p.value > 0);
