"use client";

import { useState } from "react";
import { BarList } from "@/components/charts";
import { Card, btnDanger, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { MOODS, SENSORY_LOADS, SLEEP_QUALITIES, labelsFor, ANTECEDENTS, BEHAVIORS, type AbcLog } from "@/lib/abc";
import { RATINGS, outcomeLabel, summariseCheckIns, tagLine, type CheckIn, type Rating } from "@/lib/checkins";
import { downloadTextFile, toCsv } from "@/lib/csv";
import type { TrialSession } from "@/lib/trials";
import { byTrigger, within } from "@/lib/trends";
import { useToday } from "@/lib/useToday";

const chip = (on: boolean) =>
  `min-h-12 rounded-full border px-5 font-semibold ${
    on ? "border-spruce-700 bg-spruce-700 text-white" : "border-sage-300 bg-paper text-spruce-700"
  }`;

const when = (at: string) => new Date(at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

function exportCsv(list: CheckIn[]) {
  const headers = ["checkin_id", "date_time_iso", "source", "plan", "day", "activity", "skill_area", "outcome", "finished", "steps_reached", "steps_total", "note", "sleep", "mood", "sensory_load", "food", "age_group", "support_level", "abc_log_id"];
  const rows = list.map((c) => [c.id, c.at, c.source, c.plan, c.day, c.title, c.pillar, outcomeLabel(c), c.completed ? "yes" : "no", c.stepsDone, c.stepsTotal, c.note, c.sleep, c.mood, c.sensory, c.food, c.age, c.level, c.abcId]);
  downloadTextFile(`homepath-check-ins-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(headers, rows));
}

function Editor({ item, onSave, onCancel }: { item: CheckIn; onSave: (next: CheckIn) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(item);
  const set = (patch: Partial<CheckIn>) => setDraft((d) => ({ ...d, ...patch }));
  const selects = [
    { key: "sleep", label: "Sleep last night", options: SLEEP_QUALITIES },
    { key: "mood", label: "Mood", options: MOODS },
    { key: "sensory", label: "Sensory load", options: SENSORY_LOADS },
  ] as const;
  return (
    <div className="mt-3 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-semibold">How it went</span>
          <select className={inputClass} value={draft.rating ?? ""} onChange={(e) => set({ rating: (e.target.value || undefined) as Rating | undefined })}>
            <option value="">Not recorded</option>
            {RATINGS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        {selects.map((s) => (
          <label key={s.key} className="block">
            <span className="mb-1 block font-semibold">{s.label}</span>
            <select className={inputClass} value={draft[s.key] ?? ""} onChange={(e) => set({ [s.key]: e.target.value || undefined })}>
              <option value="">Not recorded</option>
              {s.options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="block">
          <span className="mb-1 block font-semibold">Food / meals</span>
          <input className={inputClass} maxLength={120} value={draft.food ?? ""} onChange={(e) => set({ food: e.target.value || undefined })} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block font-semibold">Note</span>
        <textarea className={inputClass} rows={2} maxLength={500} value={draft.note ?? ""} onChange={(e) => set({ note: e.target.value || undefined })} />
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btnPrimary} onClick={() => onSave(draft)}>
          Save changes
        </button>
        <button type="button" className={btnSecondary} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** Activity check-ins beside the ABC and trial logs, for the last 7 or 30 days. */
export function CheckInSection({
  checkIns,
  logs,
  trials,
  onChange,
  onAddAbc,
}: {
  checkIns: CheckIn[];
  logs: AbcLog[];
  trials: TrialSession[];
  onChange: (update: (list: CheckIn[]) => CheckIn[]) => void;
  onAddAbc: (item: CheckIn) => void;
}) {
  const [days, setDays] = useState<7 | 30>(7);
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const today = useToday();
  const recent = today ? within(checkIns, today, days).sort((a, b) => b.at.localeCompare(a.at)) : [];
  const abc = today ? within(logs, today, days).sort((a, b) => b.at.localeCompare(a.at)) : [];
  const practice = today ? within(trials, today, days) : [];
  const total = practice.reduce((n, s) => n + s.independent + s.prompted + s.none, 0);
  const solo = practice.reduce((n, s) => n + s.independent, 0);
  const s = summariseCheckIns(recent);

  return (
    <section aria-labelledby="checkin-h" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="checkin-h" className="text-2xl font-bold">
          Activity check-ins
        </h2>
        <div role="group" aria-label="Time range" className="flex gap-2">
          {([7, 30] as const).map((n) => (
            <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={chip(days === n)}>
              {n} days
            </button>
          ))}
        </div>
      </div>

      <Card>
        <p>
          <strong>{s.total}</strong> check-in{s.total === 1 ? "" : "s"}
          {s.finishedPercent === null ? "" : `: ${s.finished} finished, ${s.stoppedEarly} stopped early (${s.finishedPercent}% finished)`}. Also in this
          period: <strong>{abc.length}</strong> ABC entr{abc.length === 1 ? "y" : "ies"}, <strong>{total}</strong> skill trials
          {total ? ` (${Math.round((solo / total) * 100)}% independent)` : ""}.
        </p>
        {s.total || abc.length ? (
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <BarList title="How it went" points={s.outcomes.filter((p) => p.value)} empty="Not recorded." />
            <BarList title="Activities done most" points={s.activities} empty="None yet." />
            <BarList title="Hard or stopped early" points={s.hardest} empty="None in this period." />
            <BarList title="Triggers (from ABC entries)" points={byTrigger(abc).slice(0, 3)} empty="No ABC entries." />
            <BarList title="Sleep, mood and sensory tags (check-ins)" points={s.tags} empty="No tags added." />
          </div>
        ) : null}
        {checkIns.length ? (
          <button type="button" className={`${btnSecondary} mt-4`} onClick={() => exportCsv(checkIns)}>
            Export check-ins (CSV)
          </button>
        ) : null}
      </Card>

      {recent.length === 0 ? (
        <Card>
          <p className="text-ink-soft">No check-ins in this period. They appear here after an activity from Today, a one-week plan or Right now.</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {recent.map((c) => (
            <li key={c.id} className="rounded-2xl border border-line bg-paper p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-sm text-ink-soft">
                    {when(c.at)} · {c.stepsDone} of {c.stepsTotal} steps
                  </p>
                </div>
                <span className="rounded-full bg-calm-100 px-3 py-1 text-sm font-semibold text-calm-700">{outcomeLabel(c)}</span>
              </div>
              {c.note ? <p className="mt-2">{c.note}</p> : null}
              {tagLine(c) ? <p className="mt-1 text-sm text-ink-soft">{tagLine(c)}</p> : null}
              {editing === c.id ? (
                <Editor
                  item={c}
                  onCancel={() => setEditing("")}
                  onSave={(next) => {
                    onChange((list) => list.map((x) => (x.id === next.id ? next : x)));
                    setEditing("");
                  }}
                />
              ) : (
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" className={btnSecondary} onClick={() => setEditing(c.id)}>
                    Edit
                  </button>
                  {logs.some((l) => l.id === c.abcId) ? (
                    <span className="self-center text-sm font-semibold text-spruce-700">✓ ABC details added</span>
                  ) : (
                    <button type="button" className={btnSecondary} onClick={() => onAddAbc(c)}>
                      Add ABC details
                    </button>
                  )}
                  {deleting === c.id ? (
                    <button type="button" className={btnDanger} onClick={() => onChange((list) => list.filter((x) => x.id !== c.id))}>
                      Yes, delete
                    </button>
                  ) : (
                    <button type="button" className={btnSecondary} onClick={() => setDeleting(c.id)}>
                      Delete
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {abc.length ? (
        <p className="text-sm text-ink-soft">
          Latest ABC entry: {when(abc[0].at)}, {labelsFor(abc[0].antecedents, ANTECEDENTS).join("; ")} → {labelsFor(abc[0].behaviors, BEHAVIORS).join("; ")}. The full history is below.
        </p>
      ) : null}
    </section>
  );
}
