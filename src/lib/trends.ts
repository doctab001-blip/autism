/** Pure summaries of the logs over the last N days (today included), in local time. */
import { ANTECEDENTS, labelsFor, type AbcLog } from "@/lib/abc";
import type { TrialSession } from "@/lib/trials";

export interface Point {
  label: string;
  /** null = nothing recorded (shown as a gap, not as zero). */
  value: number | null;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function lastDays(today: Date, days: number): Date[] {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1 - i));
    return d;
  });
}

export function within<T extends { at: string }>(items: T[], today: Date, days: number): T[] {
  const keys = new Set(lastDays(today, days).map(dayKey));
  return items.filter((i) => keys.has(dayKey(new Date(i.at))));
}

function byDay<T extends { at: string }>(items: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  items.forEach((i) => {
    const k = dayKey(new Date(i.at));
    map.set(k, [...(map.get(k) ?? []), i]);
  });
  return map;
}

const dayLabel = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

export function incidentsPerDay(logs: AbcLog[], today: Date, days: number): Point[] {
  const map = byDay(logs);
  return lastDays(today, days).map((d) => ({ label: dayLabel(d), value: map.get(dayKey(d))?.length ?? 0 }));
}

export function sessionsPerDay(sessions: { at: string }[], today: Date, days: number): Point[] {
  const map = byDay(sessions);
  return lastDays(today, days).map((d) => ({ label: dayLabel(d), value: map.get(dayKey(d))?.length ?? 0 }));
}

const total = (s: TrialSession) => s.independent + s.prompted + s.none;

export function trialsPerDay(sessions: TrialSession[], today: Date, days: number) {
  const map = byDay(sessions);
  const completed: Point[] = [];
  const independent: Point[] = [];
  lastDays(today, days).forEach((d) => {
    const list = map.get(dayKey(d)) ?? [];
    const trials = list.reduce((a, s) => a + total(s), 0);
    const solo = list.reduce((a, s) => a + s.independent, 0);
    completed.push({ label: dayLabel(d), value: trials });
    independent.push({ label: dayLabel(d), value: trials ? Math.round((solo / trials) * 100) : null });
  });
  return { completed, independent };
}

export const TIMES_OF_DAY = [
  { label: "Morning (5–12)", from: 5, to: 12 },
  { label: "Afternoon (12–17)", from: 12, to: 17 },
  { label: "Evening (17–21)", from: 17, to: 21 },
  { label: "Night (21–5)", from: 21, to: 5 },
];

export function byTimeOfDay(logs: AbcLog[]): Point[] {
  return TIMES_OF_DAY.map(({ label, from, to }) => ({
    label,
    value: logs.filter((l) => {
      const h = new Date(l.at).getHours();
      return from < to ? h >= from && h < to : h >= from || h < to;
    }).length,
  }));
}

/** How often each trigger was ticked (one event can have several), most common first. */
export function byTrigger(logs: AbcLog[]): Point[] {
  const counts = new Map<string, number>();
  logs.forEach((l) =>
    labelsFor(l.antecedents, ANTECEDENTS).forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1)),
  );
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
}
