"use client";

import Link from "next/link";
import { useState } from "react";
import { BarList, ColumnChart } from "@/components/charts";
import { Card, PageTitle, btnSecondary } from "@/components/ui";
import { MOODS, SENSORY_LOADS, SLEEP_QUALITIES, isAbcLogList, type AbcLog, type AbcOptionLabel } from "@/lib/abc";
import { EMPTY_TRIALS, isTrialState, type TrialState } from "@/lib/trials";
import { feelingCounts } from "@/lib/homeSessions";
import { byTimeOfDay, byTrigger, incidentsPerDay, sessionsPerDay, trialsPerDay, within, type Point } from "@/lib/trends";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useHomeSessions } from "@/lib/useHomeSessions";
import { useToday } from "@/lib/useToday";

const EMPTY_LOGS: AbcLog[] = [];

const tally = (logs: AbcLog[], options: AbcOptionLabel[], pick: (l: AbcLog) => string | undefined): Point[] =>
  options
    .map((o) => ({ label: o.label, value: logs.filter((l) => pick(l) === o.id).length }))
    .filter((p) => p.value > 0);

export function ProgressView() {
  const [logs] = useLocalStorage<AbcLog[]>("homepath.abc.logs.v1", EMPTY_LOGS, isAbcLogList);
  const [trials] = useLocalStorage<TrialState>("homepath.trials.v1", EMPTY_TRIALS, isTrialState);
  const [days, setDays] = useState<7 | 30>(7);
  const today = useToday();
  const home = useHomeSessions();
  const homeRecent = today ? within(home.sessions, today, days) : [];

  const recent = today ? within(logs, today, days) : [];
  const sessions = trials.sessions ?? [];
  const practice = today ? trialsPerDay(sessions, today, days) : null;
  const hasPractice = !!practice?.completed.some((p) => p.value);
  const undated = trials.history.length - sessions.length;

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Seeing the change" title="Progress" icon="milestone">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          Small steps add up. These charts come only from what you have logged on this device.
          Patterns are for discussion with your child’s clinicians, not a verdict.
        </p>
      </PageTitle>

      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Time range">
        {([7, 30] as const).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={days === n}
            onClick={() => setDays(n)}
            className={`min-h-12 rounded-full border px-5 font-semibold ${
              days === n ? "border-spruce-700 bg-spruce-700 text-white" : "border-sage-300 bg-paper text-spruce-700"
            }`}
          >
            Last {n} days
          </button>
        ))}
        <Link href="/summary" className={btnSecondary}>
          Therapist summary
        </Link>
      </div>

      <Card>
        <h2 className="mb-1 text-xl font-semibold">Daily sessions</h2>
        {today && homeRecent.length ? (
          <>
            <p className="mb-4 text-sm text-ink-soft">
              {homeRecent.length} session{homeRecent.length === 1 ? "" : "s"} finished in the last {days} days.
            </p>
            <div className="grid gap-8 lg:grid-cols-2">
              <ColumnChart title="Sessions per day" unit="sessions" points={sessionsPerDay(home.sessions, today, days)} />
              <BarList title="How it went" points={feelingCounts(homeRecent)} empty="Not recorded." />
            </div>
          </>
        ) : (
          <p className="text-ink-soft">
            No finished sessions in this period. Start one from{" "}
            <Link href="/today" className="font-semibold text-spruce-700 underline">
              Today
            </Link>
            .
          </p>
        )}
        {home.undated > 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            {home.undated} earlier day{home.undated === 1 ? " was" : "s were"} finished before dates were saved, so not
            counted here.
          </p>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-1 text-xl font-semibold">Practice trials</h2>
        {hasPractice && practice ? (
          <div className="grid gap-8 lg:grid-cols-2">
            <ColumnChart title="Trials completed per day" unit="trials" points={practice.completed} />
            <ColumnChart title="% done independently per day" unit="% independent" points={practice.independent} max={100} />
          </div>
        ) : (
          <p className="text-ink-soft">
            No finished sessions in this period. In{" "}
            <Link href="/pillars" className="font-semibold text-spruce-700 underline">
              Pillars
            </Link>
            , tap trials and then “Finish session”.
          </p>
        )}
        {undated > 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            {undated} earlier session{undated === 1 ? " was" : "s were"} saved without a date, so not charted here. %
            independent for recent sessions, oldest first: {trials.history.join(", ")}.
          </p>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-1 text-xl font-semibold">Behavior events (ABC)</h2>
        {recent.length === 0 || !today ? (
          <p className="text-ink-soft">
            Nothing logged in this period. Use the{" "}
            <Link href="/tracker" className="font-semibold text-spruce-700 underline">
              ABC Tracker
            </Link>
            .
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-soft">
              {recent.length} event{recent.length === 1 ? "" : "s"} in the last {days} days. A day with no events may
              also be a day nobody logged.
            </p>
            <ColumnChart title="Events per day" unit="events" points={incidentsPerDay(logs, today, days)} />
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <BarList title="What happened just before (triggers)" points={byTrigger(recent)} empty="None recorded." />
              <BarList title="Time of day" points={byTimeOfDay(recent)} empty="None recorded." />
            </div>
          </>
        )}
      </Card>

      {recent.some((l) => l.sleepQuality || l.mood || l.sensoryLoad) ? (
        <Card>
          <h2 className="mb-1 text-xl font-semibold">What else was going on</h2>
          <p className="mb-4 text-sm text-ink-soft">
            Counted only on logged events, so it cannot show that any of these caused them.
          </p>
          <div className="grid gap-8 lg:grid-cols-3">
            <BarList title="Sleep the night before" points={tally(recent, SLEEP_QUALITIES, (l) => l.sleepQuality)} empty="Not recorded." />
            <BarList title="Mood" points={tally(recent, MOODS, (l) => l.mood)} empty="Not recorded." />
            <BarList title="Sensory load" points={tally(recent, SENSORY_LOADS, (l) => l.sensoryLoad)} empty="Not recorded." />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
