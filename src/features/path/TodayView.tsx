"use client";

import Link from "next/link";
import { useState } from "react";
import { ChildVoice, EvidenceBadge } from "@/components/Evidence";
import { StepDemo } from "@/components/StepDemo";
import { Icon3D } from "@/components/Icon3D";
import { StepPicture, hasStepPictures } from "@/components/StepPicture";
import { StopIf } from "@/components/StopIf";
import { BulletList, Card, PageTitle, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { AGE_META } from "@/data/clinicalMatrix";
import { gameForDay, GAME_MINUTES } from "@/data/games";
import { CONCERNS } from "@/data/intake";
import { PROTOCOL_META } from "@/data/pathEvidence";
import { FEEL_STEADY, PRACTICES, weekOf, type Practice } from "@/data/paths";
import { useIntake } from "@/lib/useIntake";
import { HardDayPlan, HardDayToggle, useHardDay } from "./HardDay";
import { SessionPlayer } from "./SessionPlayer";
import { usePathState } from "./usePathState";

function PracticeCard({
  practice,
  day,
  done,
  onToggle,
  optional = false,
  demo = true,
}: {
  practice: Practice;
  day: number;
  done: boolean;
  onToggle: () => void;
  optional?: boolean;
  demo?: boolean;
}) {
  const { age } = useProfile();
  const meta = PROTOCOL_META[practice.protocol];
  return (
    <Card as="article" className={done ? "border-sage-300 bg-sage-50" : ""}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          {hasStepPictures(age) ? (
            <StepPicture id={practice.id} step={0} className="h-24 w-24 shrink-0" />
          ) : (
            <Icon3D name={practice.icon} size={72} className="shrink-0" />
          )}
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

      {demo ? (
        <div className="mt-4">
          <StepDemo id={practice.id} title={practice.title} steps={practice.steps} />
        </div>
      ) : null}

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
            <ol className="mt-1 list-decimal space-y-2 ps-6">
              {practice.steps.map((s, i) => (
                <li key={s}>
                  {s}
                  {hasStepPictures(age) ? (
                    <StepPicture id={practice.id} step={i + 1} className="mt-2 w-full max-w-60" />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
          <p className="rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm">
            <span className="font-semibold">For this age: </span>
            {practice.ageTip[age]}
          </p>
          <StopIf className="text-sm">{practice.stopIf}</StopIf>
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

function NowLink() {
  return (
    <Link href="/now" className="glass mt-4 flex min-h-16 items-center justify-between gap-3 rounded-3xl px-5 py-3">
      <span>
        <span className="block font-bold text-spruce-800">Need something right now?</span>
        <span className="block text-sm text-ink-soft">Calm, move, focus, screens off, bedtime, waiting</span>
      </span>
      <span aria-hidden>›</span>
    </Link>
  );
}

export function TodayView() {
  const { state, start, togglePractice, setNote, finishDay, currentDay } = usePathState();
  const { age } = useProfile();
  const { intake } = useIntake();
  // Held here so the closing screen stays up after the path moves on to the next day.
  const [session, setSession] = useState<{ day: number; practiceId: string } | null>(null);
  const concerns = intake?.concerns ?? [];
  const hardDay = useHardDay();

  if (session) {
    return (
      <>
        <h1 className="sr-only">Today’s session, day {session.day}</h1>
        <div className="-mt-6 md:mt-0">
          <SessionPlayer
            day={session.day}
            age={age}
            practice={PRACTICES[session.practiceId]}
            game={gameForDay(session.day, concerns, age)}
            onClose={() => setSession(null)}
            onComplete={(feeling, note) => {
              const { day, practiceId } = session;
              if (!state.done[`${day}:${practiceId}`]) togglePractice(day, practiceId);
              const old = state.notes[String(day)];
              setNote(day, [old, feeling, note].filter(Boolean).join("\n"));
              finishDay(day, PRACTICES[practiceId].title, feeling);
            }}
          />
        </div>
      </>
    );
  }

  if (!state.started) {
    return (
      <>
        <PageTitle eyebrow="Today" title="Start your first path" icon="today">
          One exercise and one movement game, about 10 minutes, done together. No login. Everything stays on this device.
        </PageTitle>
        <div className="-mt-6 mb-4">
          <NowLink />
        </div>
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

  if (hardDay.on) {
    return (
      <>
        <PageTitle eyebrow="Today" title="A gentle day" icon="calm-corner">
          Comfort and co-regulation come first.
        </PageTitle>
        <div className="space-y-4">
          <HardDayToggle on onToggle={hardDay.toggle} />
          <HardDayPlan />
          <NowLink />
        </div>
      </>
    );
  }

  const week = FEEL_STEADY.weeks[weekOf(currentDay.day) - 1];
  const [mainId, ...moreCore] = currentDay.core;
  const extras = [...moreCore, ...(currentDay.optional ? [currentDay.optional] : [])];
  const main = mainId ? PRACTICES[mainId] : null;
  const game = gameForDay(currentDay.day, concerns, age);
  const focus = CONCERNS.filter((c) => concerns.includes(c.id)).map((c) => c.label.toLowerCase());
  const ready = currentDay.review || (!!mainId && !!state.done[`${currentDay.day}:${mainId}`]);
  const card = (id: string, optional: boolean) => (
    <PracticeCard
      key={id}
      demo={id !== mainId}
      optional={optional}
      practice={PRACTICES[id]}
      day={currentDay.day}
      done={!!state.done[`${currentDay.day}:${id}`]}
      onToggle={() => togglePractice(currentDay.day, id)}
    />
  );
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
      <div className="-mt-4 mb-4">
        <HardDayToggle on={false} onToggle={hardDay.toggle} />
      </div>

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
      ) : main ? (
        <div className="space-y-4">
          <div className="glass rounded-3xl p-4">
            <p className="font-semibold text-spruce-800">
              <span aria-hidden>⭐ </span>
              {Object.keys(state.finished).length} of {FEEL_STEADY.days.length} stars collected
            </p>
            <ol aria-label={`Week ${week.week}`} className="mt-2 grid grid-cols-7 gap-1">
              {FEEL_STEADY.days
                .filter((d) => weekOf(d.day) === week.week)
                .map((d) => {
                  const done = !!state.finished[String(d.day)];
                  const now = d.day === currentDay.day;
                  return (
                    <li
                      key={d.day}
                      aria-current={now ? "step" : undefined}
                      className={`grid h-10 place-items-center rounded-full text-sm font-bold ${
                        done
                          ? "bg-sage-100 text-spruce-800"
                          : now
                            ? "bg-spruce-700 text-white"
                            : "border border-line text-ink-soft"
                      }`}
                    >
                      <span className="sr-only">Day </span>
                      {done ? "⭐" : d.day}
                      {done ? <span className="sr-only"> {d.day} done</span> : null}
                    </li>
                  );
                })}
            </ol>
          </div>
          <Card>
            <h2 className="text-2xl font-bold">Your plan for today</h2>
            <p className="mt-1 text-ink-soft">
              About {main.minutes + GAME_MINUTES} minutes, done together. Matched to{" "}
              {AGE_META[age].label.toLowerCase()}
.
              {focus.length
                ? ` Movement games lean towards your priorities: ${focus.join(", ")}. The daily exercise follows the same path for every family.`
                : ""}
            </p>
            {intake ? null : (
              <p className="mt-2 text-sm">
                <Link href="/start" className="font-semibold text-spruce-700 underline underline-offset-4">
                  Answer the 3-minute setup
                </Link>{" "}
                to match the plan to your child.
              </p>
            )}
            <ol className="mt-4 grid grid-cols-2 gap-3">
              {[
                { n: "1 · Exercise", title: main.title, id: main.id, icon: main.icon, mins: main.minutes },
                { n: "2 · Movement", title: game.title, id: game.id, icon: game.icon, mins: GAME_MINUTES },
              ].map((part) => (
                <li key={part.n} className="overflow-hidden rounded-2xl border border-line bg-canvas p-2">
                  {hasStepPictures(age) ? (
                    <StepPicture id={part.id} step={0} className="mb-3 w-full max-w-sm" />
                  ) : (
                    <Icon3D name={part.icon} size={72} className="mb-2" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-calm-700">{part.n}</p>
                    <p className="font-bold">{part.title}</p>
                    <p className="text-sm text-ink-soft">{part.mins} min</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className={`${btnPrimary} mt-5`}
              onClick={() => setSession({ day: currentDay.day, practiceId: mainId })}
            >
              Start today’s session
            </button>
          </Card>
          <NowLink />
          {extras.length ? (
            <details>
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
                More, only if there is energy left
              </summary>
              <div className="mt-3 space-y-4">{extras.map((id) => card(id, true))}</div>
            </details>
          ) : null}
          <StepDemo id={mainId} title={PRACTICES[mainId].title} steps={PRACTICES[mainId].steps} />
          <details>
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
              Read the whole exercise first
            </summary>
            <div className="mt-3">{card(mainId, false)}</div>
          </details>
        </div>
      ) : null}

      <Card className="mt-6">
        <details>
        <summary className="min-h-11 cursor-pointer text-lg font-semibold">Add a note or finish the day yourself</summary>
        <label htmlFor="day-note" className="mt-2 block font-semibold">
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
            onClick={() => finishDay(currentDay.day, PRACTICES[currentDay.core[0]].title)}
            className={btnPrimary}
          >
            Finish day {currentDay.day}
          </button>
          <Link href="/path" className={btnSecondary}>
            See the plan
          </Link>
        </div>
        {!ready ? (
          <p className="mt-2 text-sm text-ink-soft">Run the session, or mark the exercise done, to finish the day.</p>
        ) : null}
        </details>
      </Card>

      <ChildVoice />
    </>
  );
}
