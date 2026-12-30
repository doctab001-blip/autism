/** Activity check-ins ("homepath.checkins.v1"). Stored in this browser only. */
import type { AgeGroup, SupportLevel } from "@/data/clinicalMatrix";
import { MOODS, SENSORY_LOADS, SLEEP_QUALITIES, type AbcOptionLabel, type Mood, type SensoryLoad, type SleepQuality } from "@/lib/abc";
import type { Point } from "@/lib/trends";

export const CHECKINS_KEY = "homepath.checkins.v1";
export const EMPTY_CHECKINS: CheckIn[] = [];

export type Rating = "good" | "ok" | "hard";
export const RATINGS: { id: Rating; label: string; face: string }[] = [
  { id: "good", label: "Enjoyed it / helped", face: "😊" },
  { id: "ok", label: "OK / a little", face: "😐" },
  { id: "hard", label: "Hard / not today", face: "😟" },
];

export interface CheckInTags {
  sleep?: SleepQuality;
  mood?: Mood;
  sensory?: SensoryLoad;
  food?: string;
}

export interface CheckIn extends CheckInTags {
  id: string;
  at: string; // ISO timestamp
  age: AgeGroup;
  level: SupportLevel;
  source: "today" | "week" | "now" | "routine";
  plan?: string;
  day?: number;
  activityId: string;
  title: string;
  /** Protocol (skill area) of the activity, where it has one. */
  pillar?: string;
  /** Steps reached, out of all steps in the activity or session. */
  stepsDone: number;
  stepsTotal: number;
  /** false = stopped before the end. */
  completed: boolean;
  /** Absent when the activity was stopped before the check-in. */
  rating?: Rating;
  note?: string;
  /** The ABC entry the parent added for this check-in. */
  abcId?: string;
}

export function isCheckInList(value: unknown): value is CheckIn[] {
  return (
    Array.isArray(value) &&
    value.every((v) => {
      const c = v as CheckIn;
      return (
        typeof v === "object" &&
        v !== null &&
        typeof c.id === "string" &&
        typeof c.at === "string" &&
        typeof c.activityId === "string" &&
        typeof c.title === "string" &&
        typeof c.stepsDone === "number" &&
        typeof c.stepsTotal === "number" &&
        typeof c.completed === "boolean"
      );
    })
  );
}

const nameOf = (options: AbcOptionLabel[], id?: string) => options.find((o) => o.id === id)?.label;

/** “Sleep: Poor · Mood: Calm” for whatever was filled in. Food is free text, so it can be left out. */
export function tagLine(c: CheckInTags, includeFood = true): string {
  return [
    ["Sleep", nameOf(SLEEP_QUALITIES, c.sleep)],
    ["Mood", nameOf(MOODS, c.mood)],
    ["Sensory load", nameOf(SENSORY_LOADS, c.sensory)],
    ["Food", includeFood ? c.food : undefined],
  ]
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" · ");
}

export function outcomeLabel(c: CheckIn): string {
  const rating = RATINGS.find((r) => r.id === c.rating)?.label;
  if (c.completed) return rating ?? "Finished";
  return rating ? `${rating} (stopped early)` : "Stopped early";
}

function top(labels: string[], n: number): Point[] {
  const counts = new Map<string, number>();
  labels.forEach((l) => counts.set(l, (counts.get(l) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label, value]) => ({ label, value }));
}

export function summariseCheckIns(list: CheckIn[]) {
  const finished = list.filter((c) => c.completed).length;
  return {
    total: list.length,
    finished,
    stoppedEarly: list.length - finished,
    finishedPercent: list.length ? Math.round((finished / list.length) * 100) : null,
    outcomes: RATINGS.map((r) => ({ label: r.label, value: list.filter((c) => c.rating === r.id).length })),
    activities: top(list.map((c) => c.title), 5),
    hardest: top(list.filter((c) => c.rating === "hard" || !c.completed).map((c) => c.title), 3),
    tags: top(
      list.flatMap((c) => tagLine(c, false).split(" · ").filter(Boolean)),
      6,
    ),
  };
}
