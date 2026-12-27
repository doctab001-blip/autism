"use client";

import { useEffect, useRef, useState } from "react";
import { ChildVoice, EvidenceBadge } from "@/components/Evidence";
import { StepPicture, hasStepPictures } from "@/components/StepPicture";
import { Card, btnPrimary, btnSecondary } from "@/components/ui";
import type { Activity } from "@/data/activities";
import type { AgeGroup } from "@/data/clinicalMatrix";
import { PROTOCOL_META } from "@/data/pathEvidence";
import { say } from "@/lib/media";
import type { Outcome } from "@/lib/tried";

const OUTCOMES: { id: Outcome; label: string; face: string }[] = [
  { id: "helped", label: "It helped", face: "😊" },
  { id: "partly", label: "A little", face: "😐" },
  { id: "no", label: "Not today", face: "😟" },
];

/** One activity, one step on screen at a time, then "did it help?". */
export function ActivityPlayer({
  activity,
  age,
  onOutcome,
  onClose,
}: {
  activity: Activity;
  age: AgeGroup;
  onOutcome: (outcome: Outcome) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const meta = PROTOCOL_META[activity.protocol];
  const asking = index === activity.steps.length;

  // Keyboard and screen-reader users follow along as the step changes.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  return (
    <Card>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
        {asking ? "Did it help?" : activity.title}
        {asking ? null : <span className="sr-only">, step {index + 1} of {activity.steps.length}</span>}
      </h2>

      {asking ? (
        <>
          <p className="mt-1 text-ink-soft">Your answer builds your own “Worked for us” list on this device.</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {OUTCOMES.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`${btnSecondary} !flex-col !rounded-2xl !px-2 !py-4`}
                onClick={() => onOutcome(o.id)}
              >
                <span aria-hidden className="text-4xl">
                  {o.face}
                </span>
                {o.label}
              </button>
            ))}
          </div>
          <button type="button" className={`${btnSecondary} mt-4`} onClick={onClose}>
            Close without saving
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            Step {index + 1} of {activity.steps.length}
          </p>
          {hasStepPictures(age) ? (
            <StepPicture
              key={index}
              id={activity.id}
              step={index + 1}
              className="mx-auto mt-3 w-full max-w-[min(24rem,26dvh)]"
            />
          ) : null}
          <p className="mt-3 text-xl leading-relaxed sm:text-2xl" aria-live="polite">
            {activity.steps[index]}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={btnPrimary} onClick={() => setIndex(index + 1)}>
              {index === activity.steps.length - 1 ? "We finished" : "Next step"}
            </button>
            {index > 0 ? (
              <button type="button" className={btnSecondary} onClick={() => setIndex(index - 1)}>
                Back
              </button>
            ) : null}
            <button type="button" className={btnSecondary} onClick={onClose}>
              Stop
            </button>
          </div>
          <div className="mt-4 rounded-xl border border-calm-200 bg-calm-50 p-3">
            <p className="text-sm font-semibold text-calm-700">You can say</p>
            <p className="text-lg font-semibold">“{activity.say}”</p>
            <button type="button" className={`${btnSecondary} mt-2`} onClick={() => say(activity.say)}>
              <span aria-hidden>🔊</span> Hear it
            </button>
          </div>
          <p className="mt-3 rounded-xl border border-clay-100 bg-clay-50 p-3 text-sm text-clay-700">
            <span className="font-semibold">Stop if: </span>
            {activity.stopIf}
          </p>
          <div className="mt-3 space-y-2 rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm">
            <p>
              <span className="font-semibold">You will need: </span>
              {activity.materials}
            </p>
            <p>
              <span className="font-semibold">For this age: </span>
              {activity.ageTip[age]}
            </p>
          </div>
          <details className="mt-3">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
              Evidence and your child’s say
            </summary>
            <div className="mt-2 space-y-2">
              <EvidenceBadge level={meta.evidence} />
              <p className="text-sm text-ink-soft">{meta.why}</p>
              <ChildVoice protocol={activity.protocol} />
            </div>
          </details>
        </>
      )}
    </Card>
  );
}
