"use client";

import { useSyncExternalStore } from "react";
import { Card, PageTitle, btnPrimary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { AGE_META, FUNCTION_META, LEVEL_META } from "@/data/clinicalMatrix";
import {
  ANTECEDENTS,
  BEHAVIORS,
  CONFIDENCE_LABEL,
  CONSEQUENCES,
  FUNCTIONS,
  analyse,
  isAbcLogList,
  labelsFor,
  type AbcLog,
  type AbcOption,
} from "@/lib/abc";
import { useLocalStorage } from "@/lib/useLocalStorage";

interface TrialState {
  independent: number;
  prompted: number;
  none: number;
  history: number[];
}
const EMPTY_TRIALS: TrialState = { independent: 0, prompted: 0, none: 0, history: [] };
function isTrialState(v: unknown): v is TrialState {
  if (typeof v !== "object" || v === null) return false;
  const t = v as TrialState;
  return (
    typeof t.independent === "number" &&
    typeof t.prompted === "number" &&
    typeof t.none === "number" &&
    Array.isArray(t.history)
  );
}

function topLabels(logs: AbcLog[], pick: (l: AbcLog) => string[], options: AbcOption[], n = 3) {
  const counts = new Map<string, number>();
  logs.forEach((l) => labelsFor(pick(l), options).forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

const noopSubscribe = () => () => {};
/** Today's date, available only in the browser (empty during the static build). */
function useToday(): string {
  return useSyncExternalStore(noopSubscribe, () => new Date().toLocaleDateString(), () => "");
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function SummaryView() {
  const { age, level } = useProfile();
  const today = useToday();
  const [logs] = useLocalStorage<AbcLog[]>("homepath.abc.logs.v1", [], isAbcLogList);
  const [trials] = useLocalStorage<TrialState>("homepath.trials.v1", EMPTY_TRIALS, isTrialState);

  const sorted = [...logs].sort((a, b) => a.at.localeCompare(b.at));
  const analysis = analyse(logs);
  const totalTrials = trials.independent + trials.prompted + trials.none;
  const independentPct = totalTrials ? Math.round((trials.independent / totalTrials) * 100) : 0;
  const first = sorted[0] ? new Date(sorted[0].at).toLocaleDateString() : "";
  const last = sorted.at(-1) ? new Date(sorted.at(-1)!.at).toLocaleDateString() : "";

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="For your appointment" title="Summary for your child’s therapist">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          A one-page snapshot of what you have logged, ready to print or save as a PDF. It shows
          patterns for discussion. It is not a diagnosis.
        </p>
      </PageTitle>

      <div className="print:hidden">
        <button type="button" className={btnPrimary} onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </div>

      <Card>
        <h2 className="text-xl font-semibold">Profile used in HomePath</h2>
        <p className="mt-2">
          {AGE_META[age].label} ({AGE_META[age].range}) · {LEVEL_META[level].label}
        </p>
        <p className="mt-1 text-sm text-ink-soft">Prepared {today}. Please use initials or a nickname for your child.</p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Behavior log (ABC)</h2>
        {logs.length === 0 ? (
          <p className="mt-2 text-ink-soft">No events logged yet. Use the Tracker to start.</p>
        ) : (
          <div className="mt-3 space-y-4">
            <p>
              <strong>{logs.length}</strong> events from {first} to {last}. Average severity{" "}
              <strong>{mean(logs.map((l) => l.severity)).toFixed(1)}</strong> of 5; average length{" "}
              <strong>{Math.round(mean(logs.map((l) => l.durationMin)))} min</strong>.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {(
                [
                  ["Most common triggers", topLabels(logs, (l) => l.antecedents, ANTECEDENTS)],
                  ["Most common behaviors", topLabels(logs, (l) => l.behaviors, BEHAVIORS)],
                  ["Most common responses", topLabels(logs, (l) => l.consequences, CONSEQUENCES)],
                ] as const
              ).map(([title, rows]) => (
                <div key={title}>
                  <h3 className="font-semibold">{title}</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {rows.map(([label, n]) => (
                      <li key={label}>
                        {label} ({n})
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-semibold">Likely purpose of the behavior (pooled)</h3>
              <p className="text-sm text-ink-soft">{CONFIDENCE_LABEL[analysis.confidence]}</p>
              <ul className="mt-1 space-y-1">
                {FUNCTIONS.map((fn) => (
                  <li key={fn}>
                    {FUNCTION_META[fn].label}: <strong>{analysis.shares[fn]}%</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Skill practice (prompt tracker)</h2>
        {totalTrials === 0 && trials.history.length === 0 ? (
          <p className="mt-2 text-ink-soft">No practice trials recorded yet.</p>
        ) : (
          <div className="mt-2 space-y-1">
            <p>
              Current session: {trials.independent} independent, {trials.prompted} prompted,{" "}
              {trials.none} no response ({independentPct}% independent).
            </p>
            {trials.history.length > 0 ? (
              <p>Finished sessions, % independent (oldest to newest): {trials.history.join(", ")}.</p>
            ) : null}
          </div>
        )}
      </Card>

      <p className="text-sm text-ink-soft">
        Created by a parent with HomePath Autism, an educational tool. Please review these notes
        with your child’s clinicians before changing any plan.
      </p>
    </div>
  );
}
