"use client";

import Link from "next/link";
import { Card, PageTitle, btnSecondary } from "@/components/ui";
import { type AbcLog, isAbcLogList } from "@/lib/abc";
import { useLocalStorage } from "@/lib/useLocalStorage";

interface TrialState {
  independent: number;
  prompted: number;
  none: number;
  history: number[];
}
const EMPTY: TrialState = { independent: 0, prompted: 0, none: 0, history: [] };
function isTrialState(v: unknown): v is TrialState {
  if (typeof v !== "object" || v === null) return false;
  const t = v as TrialState;
  return typeof t.independent === "number" && typeof t.prompted === "number" && typeof t.none === "number" && Array.isArray(t.history);
}

/** Monday-start week key like 2026-12-21. */
function weekStart(iso: string): string {
  const d = new Date(iso);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

interface Point {
  label: string;
  value: number;
}

/** A simple accessible bar chart (SVG) with a data table below for screen readers. */
function BarChart({ title, unit, points, max }: { title: string; unit: string; points: Point[]; max?: number }) {
  const top = max ?? Math.max(1, ...points.map((p) => p.value));
  const w = 560;
  const h = 180;
  const gap = 8;
  const bw = Math.max(10, (w - gap * (points.length + 1)) / Math.max(points.length, 1));
  return (
    <figure>
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${w} ${h + 28}`} className="w-full" role="img" aria-label={`${title}. Details in the table below.`}>
        <line x1="0" y1={h} x2={w} y2={h} stroke="#e6e4dd" />
        {points.map((p, i) => {
          const bh = Math.round((p.value / top) * (h - 20));
          const x = gap + i * (bw + gap);
          return (
            <g key={p.label}>
              <rect x={x} y={h - bh} width={bw} height={bh} rx="6" fill="#1e4d3b" />
              <text x={x + bw / 2} y={h - bh - 5} textAnchor="middle" fontSize="12" fill="#1c2b26">
                {p.value}
              </text>
              <text x={x + bw / 2} y={h + 16} textAnchor="middle" fontSize="11" fill="#4b5b55">
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <th scope="row">{p.label}</th>
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function ProgressView() {
  const [logs] = useLocalStorage<AbcLog[]>("homepath.abc.logs.v1", [], isAbcLogList);
  const [trials] = useLocalStorage<TrialState>("homepath.trials.v1", EMPTY, isTrialState);

  const byWeek = new Map<string, AbcLog[]>();
  [...logs]
    .sort((a, b) => a.at.localeCompare(b.at))
    .forEach((l) => {
      const k = weekStart(l.at);
      byWeek.set(k, [...(byWeek.get(k) ?? []), l]);
    });
  const weeks = [...byWeek.entries()].slice(-8);
  const countPoints = weeks.map(([k, v]) => ({ label: k.slice(5), value: v.length }));
  const severityPoints = weeks.map(([k, v]) => ({ label: k.slice(5), value: Math.round(mean(v.map((l) => l.severity)) * 10) / 10 }));
  const sessionPoints = trials.history.slice(-10).map((v, i, arr) => ({ label: `#${trials.history.length - arr.length + i + 1}`, value: v }));

  const firstHalf = weeks.slice(0, Math.floor(weeks.length / 2));
  const lastHalf = weeks.slice(Math.ceil(weeks.length / 2));
  const trend =
    weeks.length >= 4
      ? mean(lastHalf.map(([, v]) => v.length)) < mean(firstHalf.map(([, v]) => v.length))
        ? "Fewer events per week recently than earlier on."
        : "Event numbers are not lower than earlier on. This is common and worth discussing with your child’s team."
      : "";

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Seeing the change" title="Progress">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          Small steps add up. These charts come only from what you have logged on this device.
          Patterns are for discussion with your child’s clinicians, not a verdict.
        </p>
      </PageTitle>

      {logs.length === 0 && trials.history.length === 0 ? (
        <Card>
          <p className="text-lg">Nothing to chart yet.</p>
          <p className="mt-1 text-ink-soft">
            Log events in the ABC Tracker, or finish a practice session of 10 trials in Pillars, and charts will appear here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/tracker" className={btnSecondary}>
              Open the ABC Tracker
            </Link>
            <Link href="/pillars" className={btnSecondary}>
              Open the Pillars
            </Link>
          </div>
        </Card>
      ) : null}

      {weeks.length > 0 ? (
        <Card>
          <h2 className="mb-1 text-xl font-semibold">Behavior events</h2>
          <p className="mb-4 text-sm text-ink-soft">Weeks beginning (month-day). Last {weeks.length} weeks with logs.</p>
          <div className="grid gap-8 lg:grid-cols-2">
            <BarChart title="Events per week" unit="Events" points={countPoints} />
            <BarChart title="Average severity (1–5)" unit="Severity" points={severityPoints} max={5} />
          </div>
          {trend ? <p className="mt-4 font-medium text-spruce-700">{trend}</p> : null}
        </Card>
      ) : null}

      {sessionPoints.length > 0 ? (
        <Card>
          <h2 className="mb-1 text-xl font-semibold">Practice sessions</h2>
          <p className="mb-4 text-sm text-ink-soft">Share of trials done independently, per finished session (latest on the right).</p>
          <BarChart title="% independent per session" unit="% independent" points={sessionPoints} max={100} />
        </Card>
      ) : null}
    </div>
  );
}
