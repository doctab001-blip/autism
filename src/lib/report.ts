/** A read-only snapshot for the child's care team, built entirely on this device. */
import { AGE_META, FUNCTION_META, LEVEL_META, type AgeGroup, type SupportLevel } from "@/data/clinicalMatrix";
import {
  ANTECEDENTS,
  BEHAVIORS,
  CONFIDENCE_LABEL,
  CONSEQUENCES,
  FUNCTIONS,
  analyse,
  contextSummary,
  labelsFor,
  type AbcLog,
  type AbcOption,
} from "@/lib/abc";
import { feelingCounts, type HomeSession } from "@/lib/homeSessions";
import type { TrialState } from "@/lib/trials";
import { byTimeOfDay, byTrigger, within, type Point } from "@/lib/trends";

export type Period = 7 | 30 | "all";

export interface Summary {
  app: "homepath";
  kind: "care-team-summary";
  generatedAt: string;
  period: string;
  profile: string;
  behaviour: {
    events: number;
    averageSeverity: number;
    averageMinutes: number;
    triggers: Point[];
    behaviours: Point[];
    responses: Point[];
    timeOfDay: Point[];
    likelyPurpose: { label: string; percent: number }[];
    confidence: string;
  };
  home: { sessions: number; feelings: Point[]; list: { date: string; title: string; feeling: string }[] };
  practice: { sessions: number; trials: number; independentPercent: number | null; currentSession: string; recentPercents: number[] };
  log: { date: string; triggers: string; behaviours: string; responses: string; severity: number; minutes: number; day: string; notes?: string }[];
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function count(logs: AbcLog[], pick: (l: AbcLog) => string[], options: AbcOption[], n = 3): Point[] {
  const counts = new Map<string, number>();
  logs.forEach((l) => labelsFor(pick(l), options).forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label, value]) => ({ label, value }));
}

export function buildSummary(input: {
  logs: AbcLog[];
  trials: TrialState;
  homeSessions: HomeSession[];
  age: AgeGroup;
  level: SupportLevel;
  period: Period;
  includeNotes: boolean;
  now: Date;
}): Summary {
  const { trials, period, includeNotes, now } = input;
  const logs = (period === "all" ? input.logs : within(input.logs, now, period)).slice().sort((a, b) => b.at.localeCompare(a.at));
  const sessions = period === "all" ? (trials.sessions ?? []) : within(trials.sessions ?? [], now, period);
  const total = sessions.reduce((a, s) => a + s.independent + s.prompted + s.none, 0);
  const solo = sessions.reduce((a, s) => a + s.independent, 0);
  const analysis = analyse(logs);
  const home = period === "all" ? input.homeSessions : within(input.homeSessions, now, period);
  return {
    app: "homepath",
    kind: "care-team-summary",
    generatedAt: now.toISOString(),
    period: period === "all" ? "All logged data" : `Last ${period} days`,
    profile: `${AGE_META[input.age].label} (${AGE_META[input.age].range}) · ${LEVEL_META[input.level].label}`,
    behaviour: {
      events: logs.length,
      averageSeverity: Math.round(mean(logs.map((l) => l.severity)) * 10) / 10,
      averageMinutes: Math.round(mean(logs.map((l) => l.durationMin))),
      triggers: byTrigger(logs).slice(0, 3),
      behaviours: count(logs, (l) => l.behaviors, BEHAVIORS),
      responses: count(logs, (l) => l.consequences, CONSEQUENCES),
      timeOfDay: byTimeOfDay(logs),
      likelyPurpose: FUNCTIONS.map((fn) => ({ label: FUNCTION_META[fn].label, percent: analysis.shares[fn] })),
      confidence: CONFIDENCE_LABEL[analysis.confidence],
    },
    home: {
      sessions: home.length,
      feelings: feelingCounts(home),
      list: home
        .slice()
        .reverse()
        .map((h) => ({
          date: new Date(h.at).toLocaleDateString(undefined, { dateStyle: "medium" }),
          title: h.title,
          feeling: h.feeling ?? "not recorded",
        })),
    },
    practice: {
      sessions: sessions.length,
      trials: total,
      independentPercent: total ? Math.round((solo / total) * 100) : null,
      currentSession: `${trials.independent} independent, ${trials.prompted} prompted, ${trials.none} no response`,
      recentPercents: trials.history,
    },
    log: logs.map((l) => {
      const notes = [l.antecedentNote, l.behaviorNote, l.consequenceNote, l.setting].filter(Boolean).join(" / ");
      return {
        date: new Date(l.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
        triggers: labelsFor(l.antecedents, ANTECEDENTS).join("; "),
        behaviours: labelsFor(l.behaviors, BEHAVIORS).join("; "),
        responses: labelsFor(l.consequences, CONSEQUENCES).join("; "),
        severity: l.severity,
        minutes: l.durationMin,
        day: contextSummary(l, includeNotes),
        ...(includeNotes && notes ? { notes } : {}),
      };
    }),
  };
}

export function summaryToText(s: Summary): string {
  const rows = (points: Point[]) => points.map((p) => `  - ${p.label}: ${p.value}`).join("\n") || "  - none recorded";
  const b = s.behaviour;
  const p = s.practice;
  return [
    "NextStep: summary for my child’s care team",
    `${s.period} · prepared ${new Date(s.generatedAt).toLocaleDateString()}`,
    s.profile,
    "",
    `BEHAVIOR EVENTS: ${b.events}${b.events ? ` (average severity ${b.averageSeverity}/5, average ${b.averageMinutes} min)` : ""}`,
    ...(b.events
      ? [
          "Triggers:",
          rows(b.triggers),
          "Behaviors:",
          rows(b.behaviours),
          "Responses:",
          rows(b.responses),
          "Time of day:",
          rows(b.timeOfDay),
          `Likely purpose (${b.confidence}): ${b.likelyPurpose.map((x) => `${x.label} ${x.percent}%`).join(", ")}`,
        ]
      : []),
    "",
    `DAILY SESSIONS AT HOME: ${s.home.sessions}${s.home.feelings.length ? ` (${s.home.feelings.map((x) => `${x.label}: ${x.value}`).join(", ")})` : ""}`,
    ...s.home.list.slice(0, 10).map((h) => `  - ${h.date}: ${h.title}, ${h.feeling.toLowerCase()}`),
    "",
    `SKILL PRACTICE: ${p.sessions} dated sessions, ${p.trials} trials${p.independentPercent === null ? "" : `, ${p.independentPercent}% independent`}`,
    `Current session: ${p.currentSession}`,
    "",
    "DAILY LOG (newest first)",
    ...s.log.slice(0, 30).map((l) =>
      [
        `${l.date} · severity ${l.severity}/5 · ${l.minutes} min`,
        `  Before: ${l.triggers}`,
        `  Behavior: ${l.behaviours}`,
        `  After: ${l.responses}`,
        l.day ? `  ${l.day}` : "",
        l.notes ? `  Notes: ${l.notes}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
    ...(s.log.length > 30 ? [`(${s.log.length - 30} older events not listed)`] : []),
    "",
    "Parent-recorded observations from an educational tool. Not a diagnosis.",
  ].join("\n");
}
