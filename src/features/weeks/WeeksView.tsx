"use client";

import { useState } from "react";
import { EvidenceBadge } from "@/components/Evidence";
import { Icon3D } from "@/components/Icon3D";
import { StepPicture, hasStepPictures } from "@/components/StepPicture";
import { Card, PageTitle, btnDanger, btnPrimary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { GAME_MINUTES } from "@/data/games";
import { PROTOCOL_META } from "@/data/pathEvidence";
import { WEEK_PLANS, planGame, planPractice, weekStorageKey, type WeekPlan } from "@/data/weekPlans";
import { SessionPlayer } from "@/features/path/SessionPlayer";
import type { PathState } from "@/features/path/usePathState";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { isWeekState } from "./weekState";

const EMPTY: PathState = { started: false, done: {}, finished: {}, notes: {} };

function PlanCard({ plan, onStart }: { plan: WeekPlan; onStart: (day: number) => void }) {
  const { age } = useProfile();
  const [state, , reset] = useLocalStorage<PathState>(weekStorageKey(plan.id), EMPTY, isWeekState);
  const index = plan.days.findIndex((_, i) => !state.finished[String(i + 1)]);
  const today = index === -1 ? null : plan.days[index];
  const practice = today ? planPractice(today.practice, age) : null;
  const game = today ? planGame(today.game, age) : null;
  const count = Object.keys(state.finished).length;

  return (
    <Card as="section">
      <h2 className="text-2xl font-bold">{plan.title}</h2>
      <p className="mt-1 text-ink-soft">{plan.summary}</p>
      <p className="mt-3 font-semibold text-spruce-800">
        <span aria-hidden>⭐ </span>
        {count} of {plan.days.length} days done
      </p>

      {practice && game ? (
        <div className="mt-3 rounded-2xl border border-line bg-canvas p-3">
          <div className="flex items-start gap-3">
            {hasStepPictures(age) ? (
              <StepPicture id={practice.id} step={0} className="h-24 w-24 shrink-0" />
            ) : (
              <Icon3D name={practice.icon} size={64} className="shrink-0" />
            )}
            <div>
              <p className="text-sm font-semibold text-calm-700">Day {index + 1}</p>
              <h3 className="text-lg font-bold">{practice.title}</h3>
              <p className="text-sm text-ink-soft">
                {practice.minutes} min, then {game.title.toLowerCase()} ({GAME_MINUTES} min)
              </p>
            </div>
          </div>
          <div className="mt-3">
            <EvidenceBadge level={PROTOCOL_META[practice.protocol].evidence} />
          </div>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={() => onStart(index + 1)}>
            Start day {index + 1}: {plan.title.toLowerCase()}
          </button>
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-calm-200 bg-calm-50 p-4">
          <span className="font-semibold">Day 7, rest and review: </span>
          {plan.milestone}
        </p>
      )}

      <details className="mt-3">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
          See all seven days
        </summary>
        <ol className="mt-2 space-y-2">
          {plan.days.map((d, i) => (
            <li key={i} className="rounded-xl border border-line p-3">
              <span className="font-semibold">Day {i + 1}: </span>
              {planPractice(d.practice, age).title} · {planGame(d.game, age).title}
              {state.finished[String(i + 1)] ? " · ✓ done" : ""}
            </li>
          ))}
          <li className="rounded-xl border border-line p-3">
            <span className="font-semibold">Day 7: </span>Rest and look back
          </li>
        </ol>
      </details>

      {count ? (
        <button
          type="button"
          className={`${btnDanger} mt-3`}
          onClick={() => {
            if (window.confirm(`Start “${plan.title}” again and delete its progress on this device?`)) reset();
          }}
        >
          Start this week again
        </button>
      ) : null}
    </Card>
  );
}

function Session({ plan, day, onClose }: { plan: WeekPlan; day: number; onClose: () => void }) {
  const { age } = useProfile();
  const [, setState] = useLocalStorage<PathState>(weekStorageKey(plan.id), EMPTY, isWeekState);
  const item = plan.days[day - 1];
  return (
    <>
      <h1 className="sr-only">
        {plan.title}, day {day}
      </h1>
      <div className="-mt-6 md:mt-0">
        <SessionPlayer
          day={day}
          plan={plan.id}
          age={age}
          practice={planPractice(item.practice, age)}
          game={planGame(item.game, age)}
          onClose={onClose}
          onComplete={(feeling, note) =>
            setState((p) => ({
              ...p,
              started: true,
              finished: { ...p.finished, [String(day)]: true },
              notes: { ...p.notes, [String(day)]: note ? `${feeling}\n${note}` : feeling },
              sessions: [
                ...(p.sessions ?? []).filter((s) => s.day !== day),
                { at: new Date().toISOString(), plan: plan.id, day, title: planPractice(item.practice, age).title, feeling },
              ],
            }))
          }
        />
      </div>
    </>
  );
}

export function WeeksView() {
  const [session, setSession] = useState<{ plan: WeekPlan; day: number } | null>(null);

  if (session) {
    return <Session plan={session.plan} day={session.day} onClose={() => setSession(null)} />;
  }

  return (
    <>
      <PageTitle eyebrow="My plan" title="One-week plans" icon="plan">
        Pick one theme for a week. Missing a day is fine. These are skills and comfort practices, not a treatment.
      </PageTitle>
      <div className="space-y-6">
        {WEEK_PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} onStart={(day) => setSession({ plan, day })} />
        ))}
      </div>
    </>
  );
}
