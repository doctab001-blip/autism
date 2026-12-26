"use client";

import Link from "next/link";
import { ChildVoice, EvidenceBadge } from "@/components/Evidence";
import { Icon3D } from "@/components/Icon3D";
import { BulletList, Card, PageTitle, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { PROTOCOL_META } from "@/data/pathEvidence";
import { FEEL_STEADY, PRACTICES, weekOf, type Practice } from "@/data/paths";
import { allCoreDone, usePathState } from "./usePathState";

function PracticeCard({
  practice,
  day,
  done,
  onToggle,
  optional = false,
}: {
  practice: Practice;
  day: number;
  done: boolean;
  onToggle: () => void;
  optional?: boolean;
}) {
  const { age } = useProfile();
  const meta = PROTOCOL_META[practice.protocol];
  return (
    <Card as="article" className={done ? "border-sage-300 bg-sage-50" : ""}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <Icon3D name={practice.icon} size={72} />
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-calm-700">
              {optional ? "Optional · " : ""}
              {practice.skill}
            </p>
            <h3 className="mt-1 text-xl font-bold text-ink">{practice.title}</h3>
            <p className="mt-1 text-ink-soft">{practice.minutes} min</p>
          </div>
        </div>
        <EvidenceBadge level={meta.evidence} />
      </div>

      <details className="mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
          How to do it
        </summary>
        <div className="mt-3 space-y-4">
          <div>
            <h4 className="font-semibold">You will need</h4>
            <BulletList items={practice.materials} className="mt-1" />
          </div>
          <div>
            <h4 className="font-semibold">Steps</h4>
            <ol className="mt-1 list-decimal space-y-2 pl-6">
              {practice.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <p className="rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm">
            <span className="font-semibold">For this age: </span>
            {practice.ageTip[age]}
          </p>
          <p className="rounded-xl border border-clay-100 bg-clay-50 p-3 text-sm text-clay-700">
            <span className="font-semibold">Stop if: </span>
            {practice.stopIf}
          </p>
          <p className="text-sm text-ink-soft">{meta.why}</p>
          <ChildVoice protocol={practice.protocol} />
        </div>
      </details>

      <div className="mt-4">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={done}
          aria-label={`${done ? "Undo" : "Mark done"}: ${practice.title}, day ${day}`}
          className={done ? btnSecondary : btnPrimary}
        >
          {done ? "✓ Done (tap to undo)" : "Mark done"}
        </button>
      </div>
    </Card>
  );
}

export function TodayView() {
  const { state, start, togglePractice, setNote, finishDay, currentDay } = usePathState();

  if (!state.started) {
    return (
      <>
        <PageTitle eyebrow="Today" title="Start your first path" icon="today">
          Short daily practices, about 10–15 minutes. No login. Everything stays on this device.
        </PageTitle>
        <Card>
          <h2 className="text-2xl font-bold">{FEEL_STEADY.title}</h2>
          <p className="mt-2 max-w-2xl text-lg text-ink-soft">{FEEL_STEADY.summary}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {FEEL_STEADY.weeks.map((w) => (
              <li key={w.week} className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-sm font-semibold text-calm-700">Week {w.week}</p>
                <p className="font-semibold">{w.title}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            These are skills and comfort practices for home. They are not a treatment for autism and
            do not replace your child’s clinical team.
          </p>
          <div className="mt-5">
            <button type="button" onClick={start} className={btnPrimary}>
              Start week 1
            </button>
          </div>
        </Card>
      </>
    );
  }

  if (!currentDay) {
    return (
      <>
        <PageTitle eyebrow="Today" title="Path complete" icon="milestone">
          You finished all four weeks. Look back at your notes and share them with your child’s team.
        </PageTitle>
        <Card>
          <Link href="/path" className={btnPrimary}>
            See the plan
          </Link>
        </Card>
      </>
    );
  }

  const week = FEEL_STEADY.weeks[weekOf(currentDay.day) - 1];
  const ready = currentDay.review || allCoreDone(currentDay, state.done);
  const note = state.notes[String(currentDay.day)] ?? "";

  return (
    <>
      <PageTitle
        eyebrow={`Day ${currentDay.day} · Week ${week.week}: ${week.title}`}
        title="Today"
        icon="today"
      >
        {week.focus}
      </PageTitle>

      {currentDay.review ? (
        <Card>
          <div className="flex items-start gap-4">
            <Icon3D name="milestone" size={72} />
            <div>
              <h2 className="text-2xl font-bold">Rest and review</h2>
              <p className="mt-2 text-ink-soft">No practices today. Notice what went well this week.</p>
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-calm-200 bg-calm-50 p-4">
            <span className="font-semibold">Week {week.week} milestone: </span>
            {week.milestone}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {currentDay.core.map((id) => (
            <PracticeCard
              key={id}
              practice={PRACTICES[id]}
              day={currentDay.day}
              done={!!state.done[`${currentDay.day}:${id}`]}
              onToggle={() => togglePractice(currentDay.day, id)}
            />
          ))}
          {currentDay.optional ? (
            <PracticeCard
              optional
              practice={PRACTICES[currentDay.optional]}
              day={currentDay.day}
              done={!!state.done[`${currentDay.day}:${currentDay.optional}`]}
              onToggle={() => togglePractice(currentDay.day, currentDay.optional as string)}
            />
          ) : null}
        </div>
      )}

      <Card className="mt-6">
        <label htmlFor="day-note" className="text-lg font-semibold">
          Today’s note
        </label>
        <p className="text-sm text-ink-soft">
          What did your child enjoy or find hard? Saved on this device only.
        </p>
        <textarea
          id="day-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(currentDay.day, e.target.value)}
          className={`${inputClass} mt-2`}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!ready}
            onClick={() => finishDay(currentDay.day)}
            className={btnPrimary}
          >
            Finish day {currentDay.day}
          </button>
          <Link href="/path" className={btnSecondary}>
            See the plan
          </Link>
        </div>
        {!ready ? (
          <p className="mt-2 text-sm text-ink-soft">Mark the practices done to finish the day.</p>
        ) : null}
      </Card>

      <ChildVoice />
    </>
  );
}
