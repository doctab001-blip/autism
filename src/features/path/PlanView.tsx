"use client";

import Link from "next/link";
import { Icon3D } from "@/components/Icon3D";
import { Card, PageTitle, btnDanger, btnPrimary } from "@/components/ui";
import { FEEL_STEADY, PRACTICES } from "@/data/paths";
import { usePathState } from "./usePathState";

export function PlanView() {
  const { state, reset, reopenDay, currentDay } = usePathState();
  const finishedCount = Object.keys(state.finished).length;

  return (
    <>
      <PageTitle eyebrow="My plan" title={FEEL_STEADY.title} icon="plan">
        {FEEL_STEADY.summary}
      </PageTitle>

      <Card className="mb-6">
        <p className="text-lg">
          <span className="font-bold">{finishedCount}</span> of 28 days finished
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={28}
          aria-valuenow={finishedCount}
          aria-label="Days finished"
          className="mt-2 h-3 overflow-hidden rounded-full bg-sage-100"
        >
          <div className="h-full bg-sage-500" style={{ width: `${(finishedCount / 28) * 100}%` }} />
        </div>
        <div className="mt-4">
          <Link href="/today" className={btnPrimary}>
            {state.started ? "Go to today" : "Start week 1"}
          </Link>
        </div>
      </Card>

      <Link href="/weeks" className="glass mb-6 flex min-h-16 items-center justify-between gap-3 rounded-3xl px-5 py-3">
        <span>
          <span className="block font-bold text-spruce-800">One-week plans</span>
          <span className="block text-sm text-ink-soft">Asking and communicating · Bedtime and screens</span>
        </span>
        <span aria-hidden>›</span>
      </Link>

      <div className="space-y-6">
        {FEEL_STEADY.weeks.map((w) => {
          const days = FEEL_STEADY.days.filter((d) => Math.ceil(d.day / 7) === w.week);
          const weekDone = days.every((d) => state.finished[String(d.day)]);
          return (
            <Card key={w.week}>
              <h2 className="text-xl font-bold">
                Week {w.week}: {w.title}
              </h2>
              <p className="mt-1 text-ink-soft">{w.focus}</p>
              <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                {days.map((d) => {
                  const isDone = !!state.finished[String(d.day)];
                  const isCurrent = state.started && currentDay?.day === d.day;
                  return (
                    <li
                      key={d.day}
                      className={`rounded-xl border p-3 ${
                        isCurrent
                          ? "border-sage-500 bg-sage-50"
                          : isDone
                            ? "border-sage-200 bg-sage-50"
                            : "border-line bg-canvas"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">
                          Day {d.day}
                          {isCurrent ? " · today" : ""}
                        </p>
                        <span className="text-sm text-ink-soft">
                          {isDone ? "✓ Finished" : d.review ? "Review" : ""}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {d.review ? (
                          <Icon3D name="milestone" size={32} />
                        ) : (
                          d.core.map((id) => <Icon3D key={id} name={PRACTICES[id].icon} size={32} />)
                        )}
                      </div>
                      <p className="mt-1 text-sm text-ink-soft">
                        {d.review
                          ? "Rest and look back"
                          : d.core.map((id) => PRACTICES[id].title).join(" · ")}
                      </p>
                      {isDone ? (
                        <button
                          type="button"
                          onClick={() => reopenDay(d.day)}
                          className="mt-1 min-h-11 text-sm font-semibold text-calm-700 underline"
                        >
                          Reopen day {d.day}
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
              <p
                className={`mt-4 rounded-xl border p-3 text-sm ${
                  weekDone ? "border-sage-300 bg-sage-100" : "border-line bg-canvas"
                }`}
              >
                <Icon3D name="milestone" size={24} className="me-2 inline-block align-middle" />
                <span className="font-semibold">Milestone: </span>
                {w.milestone}
              </p>
            </Card>
          );
        })}
      </div>

      {state.started ? (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset this path and delete your notes on this device?")) reset();
            }}
            className={btnDanger}
          >
            Reset this path
          </button>
        </div>
      ) : null}
    </>
  );
}
