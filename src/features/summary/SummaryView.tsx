"use client";

import { EMPTY_TRIED, TRIED_KEY, isTriedState, triedLine, workedForUs, type TriedState } from "@/lib/tried";
import { useState } from "react";
import { PrintOpenDetails } from "@/components/PrintOpenDetails";
import { Card, PageTitle, btnPrimary, btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { isAbcLogList, type AbcLog } from "@/lib/abc";
import { CHECKINS_KEY, EMPTY_CHECKINS, isCheckInList, type CheckIn } from "@/lib/checkins";
import { downloadTextFile } from "@/lib/csv";
import { buildSummary, summaryToText, type Period } from "@/lib/report";
import { shareReport } from "@/lib/share";
import { EMPTY_TRIALS, isTrialState, type TrialState } from "@/lib/trials";
import type { Point } from "@/lib/trends";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useHomeSessions } from "@/lib/useHomeSessions";
import { useToday } from "@/lib/useToday";

const EMPTY_LOGS: AbcLog[] = [];
const EMPTY_TICKS: Record<string, boolean> = {};
const isTicks = (v: unknown): v is Record<string, boolean> => typeof v === "object" && v !== null && !Array.isArray(v);
const PERIODS: { value: Period; label: string }[] = [
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
  { value: "all", label: "Everything" },
];
/** Events listed on the printed page, so it stays a single sheet. */
const PRINT_ROWS = 3;

function List({ title, points }: { title: string; points: Point[] }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-1 list-disc pl-5">
        {points.map((p) => (
          <li key={p.label}>
            {p.label} ({p.value})
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SummaryView() {
  const { age, level } = useProfile();
  const today = useToday();
  const [logs] = useLocalStorage<AbcLog[]>("homepath.abc.logs.v1", EMPTY_LOGS, isAbcLogList);
  const [trials] = useLocalStorage<TrialState>("homepath.trials.v1", EMPTY_TRIALS, isTrialState);
  const [tried] = useLocalStorage<TriedState>(TRIED_KEY, EMPTY_TRIED, isTriedState);
  const [checkIns] = useLocalStorage<CheckIn[]>(CHECKINS_KEY, EMPTY_CHECKINS, isCheckInList);
  const [screen] = useLocalStorage("homepath.safety.screen.v1", EMPTY_TICKS, isTicks);
  const [asked] = useLocalStorage("homepath.safety.providerQs.v1", EMPTY_TICKS, isTicks);
  const [flags] = useLocalStorage("homepath.safety.flags.v1", EMPTY_TICKS, isTicks);
  const { sessions: homeSessions } = useHomeSessions();
  const helped = workedForUs(tried).slice(0, 8).map((w) => triedLine(w.activity, w.tried));
  const [period, setPeriod] = useState<Period>(30);
  const [includeNotes, setIncludeNotes] = useState(false);
  const [message, setMessage] = useState("");

  const summary = today ? buildSummary({ checkIns, screen, asked, flags, logs, trials, homeSessions, age, level, period, includeNotes, now: today }) : null;
  const b = summary?.behaviour;
  const p = summary?.practice;

  const reportText = () =>
    summary ? summaryToText(summary) + (helped.length ? `\n\nWhat has helped at home\n${helped.join("\n")}` : "") : "";
  const fileName = (ext: string) => `homepath-summary-${new Date().toISOString().slice(0, 10)}.${ext}`;

  return (
    <div className="one-page space-y-6">
      <PrintOpenDetails />
      <PageTitle eyebrow="For your appointment" title="Summary for your child’s therapist" icon="ask-card">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          A one-page snapshot of what you have logged, to print, save as a PDF or share. It shows patterns for
          discussion. It is not a diagnosis.
        </p>
      </PageTitle>

      <Card className="print:hidden">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Time period">
          {PERIODS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={period === o.value}
              onClick={() => setPeriod(o.value)}
              className={`min-h-12 rounded-full border px-5 font-semibold ${
                period === o.value ? "border-spruce-700 bg-spruce-700 text-white" : "border-sage-300 bg-paper text-spruce-700"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <label className="mt-3 flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="h-5 w-5 accent-spruce-700"
            checked={includeNotes}
            onChange={(e) => setIncludeNotes(e.target.checked)}
          />
          Include my written notes (check them for names first)
        </label>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className={btnPrimary} onClick={() => window.print()}>
            Print or save as PDF
          </button>
          <button
            type="button"
            className={btnSecondary}
            disabled={!summary}
            onClick={async () => setMessage(await shareReport(fileName("txt"), reportText()))}
          >
            Share report
          </button>
          <button
            type="button"
            className={btnSecondary}
            disabled={!summary}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(reportText());
                setMessage("Copied. Paste it wherever you choose.");
              } catch {
                setMessage("Copying isn’t available here. Use Share report instead.");
              }
            }}
          >
            Copy as text
          </button>
          <button
            type="button"
            className={btnSecondary}
            disabled={!summary}
            onClick={() => summary && downloadTextFile(fileName("json"), JSON.stringify({ ...summary, helpedAtHome: helped }, null, 2), "application/json")}
          >
            Download data (.json)
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          Nothing is sent by NextStep. You choose who receives the file, and a copy you send cannot be taken back.
        </p>
        <p role="status" className="min-h-6 font-medium text-spruce-700">
          {message}
        </p>
      </Card>

      {summary && b && p ? (
        <>
          <Card>
            <h2 className="text-xl font-semibold">{summary.period}</h2>
            <p className="mt-1">{summary.profile}</p>
            <p className="text-sm text-ink-soft">
              Prepared {today?.toLocaleDateString()}. Please use initials or a nickname for your child.
            </p>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold">Activity check-ins</h2>
            {summary.checkIns.total === 0 ? (
              <p className="mt-2 text-ink-soft">No check-ins in this period.</p>
            ) : (
              <div className="mt-2 space-y-1">
                <p>
                  <strong>{summary.checkIns.total}</strong> check-ins: {summary.checkIns.finished} finished,{" "}
                  {summary.checkIns.stoppedEarly} stopped early ({summary.checkIns.finishedPercent}% finished).
                </p>
                {summary.checkIns.outcomes.length ? (
                  <p>{summary.checkIns.outcomes.map((x) => `${x.label}: ${x.value}`).join(" · ")}</p>
                ) : null}
                {summary.checkIns.hardest.length ? (
                  <p>
                    <strong>Hard or stopped early:</strong>{" "}
                    {summary.checkIns.hardest.map((x) => `${x.label} (${x.value})`).join(", ")}
                  </p>
                ) : null}
                {summary.checkIns.tags.length ? (
                  <p>
                    <strong>Day context:</strong> {summary.checkIns.tags.map((x) => `${x.label} (${x.value})`).join(", ")}
                  </p>
                ) : null}
                {includeNotes && summary.checkIns.list.some((x) => x.note) ? (
                  <ul className="list-disc pl-5">
                    {summary.checkIns.list
                      .filter((x) => x.note)
                      .slice(0, 2)
                      .map((x, i) => (
                        <li key={i} className="">
                          {x.date}, {x.title}: {x.note}
                        </li>
                      ))}
                  </ul>
                ) : null}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold">Behavior patterns (ABC)</h2>
            {b.events === 0 ? (
              <p className="mt-2 text-ink-soft">No events logged in this period.</p>
            ) : (
              <div className="mt-2 space-y-3">
                <p>
                  <strong>{b.events}</strong> events. Average severity <strong>{b.averageSeverity}</strong> of 5;
                  average length <strong>{b.averageMinutes} min</strong>.
                </p>
                <div className="grid gap-4 md:grid-cols-4 print:grid-cols-4">
                  <List title="Triggers" points={b.triggers} />
                  <List title="Behaviors" points={b.behaviours} />
                  <List title="Responses" points={b.responses} />
                  <List title="Time of day" points={b.timeOfDay} />
                </div>
                <p>
                  <strong>Likely purpose</strong> ({b.confidence}):{" "}
                  {b.likelyPurpose.map((x) => `${x.label} ${x.percent}%`).join(" · ")}
                </p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold">Daily sessions at home</h2>
            <p className="mt-1">
              {summary.home.sessions} finished
              {summary.home.feelings.length
                ? `: ${summary.home.feelings.map((x) => `${x.label.toLowerCase()} ${x.value}`).join(", ")}`
                : ""}
              .
            </p>
            {summary.home.list.length ? (
              <ul className="mt-2 list-disc pl-5">
                {summary.home.list.slice(0, 5).map((h, i) => (
                  <li key={i}>
                    {h.date}: {h.title} ({h.feeling.toLowerCase()})
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold">Skill practice</h2>
            <p className="mt-1">
              {p.sessions} dated session{p.sessions === 1 ? "" : "s"}, {p.trials} trials
              {p.independentPercent === null ? "" : `, ${p.independentPercent}% independent`}. Current session:{" "}
              {p.currentSession}.
            </p>
            {p.recentPercents.length > 0 ? (
              <p>Recent sessions, % independent (oldest to newest): {p.recentPercents.join(", ")}.</p>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold">Questions for the clinician</h2>
            <ul className="mt-2 list-disc pl-6">
              {summary.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </Card>

          {helped.length > 0 ? (
            <Card>
              <h2 className="text-xl font-semibold">What has helped at home</h2>
              <ul className="mt-2 list-disc pl-6">
                {helped.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="text-sm text-ink-soft">All time, as marked by the parent. Not filtered by the period above.</p>
            </Card>
          ) : null}

          {summary.log.length > 0 ? (
            <Card>
              <details>
                <summary className="min-h-11 cursor-pointer py-1 text-xl font-semibold">
                  Daily log ({summary.log.length})
                </summary>
                <ul className="mt-2 divide-y divide-line">
                  {summary.log.slice(0, 30).map((l, i) => (
                    <li key={i} className={`py-2 ${i >= PRINT_ROWS ? "print:hidden" : ""}`}>
                      <strong>{l.date}</strong> · severity {l.severity}/5 · {l.minutes} min
                      <span className="block">
                        {l.triggers} → {l.behaviours} → {l.responses}
                      </span>
                      {l.day || l.notes ? (
                        <span className="block text-ink-soft">
                          {[l.day, l.notes].filter(Boolean).join(" · ")}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {summary.log.length > PRINT_ROWS ? (
                  <p className="hidden print:block">
                    The {PRINT_ROWS} most recent of {summary.log.length} events. The full log is available as a CSV.
                  </p>
                ) : null}
              </details>
            </Card>
          ) : null}
        </>
      ) : null}

      <p className="text-sm text-ink-soft">
        {summary?.disclaimer} Created by a parent with NextStep, an educational tool. Please review these notes with your child’s
        clinicians before changing any plan.
      </p>
    </div>
  );
}
