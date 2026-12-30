/**
 * How much of an activity to show at first. Rough home-support planning only:
 * not a diagnosis, and not a clinical recommendation. Only type imports, so the
 * tests can load this file directly in Node.
 *
 * Steps are never cut by position: that can drop the ending of a sequence (the
 * “Then” in First–Then). An activity is shortened only if it names its core steps.
 */
import type { AgeGroup, SupportLevel } from "@/data/clinicalMatrix";
import type { CheckIn } from "@/lib/checkins";

export type CueDensity = "child-anchor-only" | "balanced";

export interface Shape {
  /** Positions of the steps to show, counted from 0. */
  steps: number[];
  timerSeconds: number;
  cueDensity: CueDensity;
}

/** Longest countdown. A timer is only ever shortened, never lengthened. */
const TIMER_CAP: Record<AgeGroup, Record<SupportLevel, number>> = {
  early: { level1: Infinity, level2: 180, level3: 60 },
  school: { level1: Infinity, level2: Infinity, level3: 60 },
  teen: { level1: Infinity, level2: Infinity, level3: 60 },
};

/** Who starts on the core steps without Hard-Day mode. */
const STARTS_SHORT: Record<AgeGroup, Record<SupportLevel, boolean>> = {
  early: { level1: false, level2: true, level3: true },
  school: { level1: false, level2: false, level3: true },
  teen: { level1: false, level2: false, level3: true },
};

export type Today = "suggested" | "full" | "short";

/** True when the last two visits to this activity were hard or stopped early. */
export function struggledLately(checkIns: CheckIn[], activityId: string): boolean {
  const last = checkIns
    .filter((c) => c.activityId === activityId)
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(-2);
  return last.length === 2 && last.every((c) => c.rating === "hard" || !c.completed);
}

export function resolveActivityForProfile(
  activity: { steps: string[]; minutes: number; shortSteps?: number[] },
  profile: { age: AgeGroup; level: SupportLevel; hardDay?: boolean },
  /** The parent’s own choice for this visit; "suggested" follows the profile. */
  today: Today = "suggested",
): Shape {
  const all = activity.steps.map((_, i) => i);
  const authored = activity.minutes * 60;
  if (today === "full") return { steps: all, timerSeconds: authored, cueDensity: "balanced" };

  const { age, level, hardDay = false } = profile;
  const gentle = hardDay || today === "short";
  const row = gentle ? "level3" : level;
  const short = gentle || (STARTS_SHORT[age]?.[level] ?? false);
  const core = all.filter((i) => activity.shortSteps?.includes(i));
  return {
    steps: short && core.length ? core : all,
    timerSeconds: Math.min(authored, TIMER_CAP[age]?.[row] ?? authored),
    cueDensity: row === "level3" ? "child-anchor-only" : "balanced",
  };
}
