"use client";

import { useEffect, useRef, useState } from "react";
import { ExerciseVideo } from "@/components/ExerciseVideo";
import { Icon3D } from "@/components/Icon3D";
import { StepPicture, hasStepPictures } from "@/components/StepPicture";
import { Card, btnPrimary, btnSecondary } from "@/components/ui";
import type { AgeGroup } from "@/data/clinicalMatrix";
import { GAME_MINUTES, type MovementGame } from "@/data/games";
import type { Practice } from "@/data/paths";

export type Feeling = "Enjoyed it" | "It was OK" | "It was hard";
const FEELINGS: { label: Feeling; face: string }[] = [
  { label: "Enjoyed it", face: "😊" },
  { label: "It was OK", face: "😐" },
  { label: "It was hard", face: "😟" },
];

/** A quiet optional timer: no alarm, it just says when the time is up. */
function GameTimer() {
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null && left > 0;
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + (left as number) * 1000;
    const id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 500);
    return () => clearInterval(id);
    // Restart only when the timer starts or stops, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  if (left === null) {
    return (
      <button type="button" className={btnSecondary} onClick={() => setLeft(GAME_MINUTES * 60)}>
        Start a {GAME_MINUTES}-minute timer
      </button>
    );
  }
  return (
    <p className="text-2xl font-bold tabular-nums" role="timer">
      {left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Time’s up"}
    </p>
  );
}

/** One exercise, then one movement game, one step on screen at a time. */
export function SessionPlayer({
  practice,
  game,
  age,
  day,
  onComplete,
  onClose,
}: {
  practice: Practice;
  game: MovementGame;
  age: AgeGroup;
  day: number;
  onComplete: (feeling: Feeling) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const screens = [
    ...practice.steps.map((text, i) => ({ part: "exercise" as const, text, i })),
    ...game.steps.map((text, i) => ({ part: "game" as const, text, i })),
  ];
  const screen = screens[index];

  // Keyboard and screen-reader users follow along as the step changes.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index, feeling]);

  if (feeling) {
    return (
      <Card>
        <div className="flex flex-col items-center gap-4 text-center">
          <Icon3D name="milestone" size={96} />
          <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
            <span aria-hidden>⭐ </span>Day {day} done
          </h2>
          <p className="max-w-md text-lg text-ink-soft">
            You showed up and practised together. That counts, however it went.
          </p>
          <button type="button" className={btnPrimary} onClick={onClose}>
            Close
          </button>
        </div>
      </Card>
    );
  }

  const exercise = screen?.part !== "game";
  return (
    <Card>
      <progress
        className="h-2 w-full appearance-none overflow-hidden rounded-full bg-line accent-[#244b8a] [&::-moz-progress-bar]:bg-[#244b8a] [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-[#244b8a]"
        max={screens.length}
        value={index}
        aria-label="Session progress"
      />
      {screen ? (
        <>
          <div className="mt-3 flex items-center gap-3">
            <Icon3D name={exercise ? practice.icon : game.icon} size={44} />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-calm-700">
                {exercise ? "1 of 2 · Exercise" : "2 of 2 · Movement game"}
              </p>
              <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
                {exercise ? practice.title : game.title}
                <span className="sr-only">
                  , step {screen.i + 1} of {exercise ? practice.steps.length : game.steps.length}
                </span>
              </h2>
            </div>
          </div>
          {hasStepPictures(age) ? (
            <StepPicture
              key={`${exercise ? practice.id : game.id}-${screen.i}`}
              id={exercise ? practice.id : game.id}
              step={screen.i + 1}
              className="mx-auto mt-3 w-full max-w-[min(24rem,24dvh)]"
            />
          ) : null}
          <p className="mt-3 text-xl leading-relaxed sm:text-2xl" aria-live="polite">
            {screen.text}
          </p>
          {exercise && practice.say ? (
            <p className="mt-2 text-ink-soft">
              <span className="font-semibold">You can say: </span>“{practice.say}”
            </p>
          ) : null}
          {exercise && screen.i === 0 ? <ExerciseVideo id={practice.id} title={practice.title} className="mt-3" /> : null}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={btnPrimary} onClick={() => setIndex(index + 1)}>
              {index === screens.length - 1
                ? "We finished"
                : screen.part === "exercise" && screens[index + 1].part === "game"
                  ? "On to the game"
                  : "Next step"}
            </button>
            {index > 0 ? (
              <button type="button" className={btnSecondary} onClick={() => setIndex(index - 1)}>
                Back
              </button>
            ) : null}
            <button type="button" className={btnSecondary} onClick={onClose}>
              Stop for today
            </button>
          </div>
          {!exercise ? (
            <div className="mt-4">
              <GameTimer />
            </div>
          ) : null}
          <p className="mt-5 rounded-xl border border-clay-100 bg-clay-50 p-3 text-sm text-clay-700">
            <span className="font-semibold">Stop if: </span>
            {exercise ? practice.stopIf : "Your child pulls away, gets upset or gets too excited. Stopping is fine."}
          </p>
          {screen.i === 0 ? (
            <div className="mt-4 space-y-2 rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm">
              <p>
                <span className="font-semibold">You will need: </span>
                {exercise ? practice.materials.join("; ") : game.materials}
              </p>
              <p>
                <span className="font-semibold">For this age: </span>
                {exercise ? practice.ageTip[age] : game.ageTip[age]}
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-4">
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
            How did it go for your child?
          </h2>
          <p className="mt-1 text-ink-soft">Let your child point or tap if they want to.</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {FEELINGS.map((f) => (
              <button
                key={f.label}
                type="button"
                className={`${btnSecondary} !flex-col !rounded-2xl !px-2 !py-4`}
                onClick={() => {
                  setFeeling(f.label);
                  onComplete(f.label);
                }}
              >
                <span aria-hidden className="text-4xl">
                  {f.face}
                </span>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
