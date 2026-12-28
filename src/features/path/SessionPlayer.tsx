"use client";

import { ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Icon3D } from "@/components/Icon3D";
import { StepDemo } from "@/components/StepDemo";
import { StepHero } from "@/components/StepHero";
import { MaterialChips } from "@/components/MaterialChips";
import { Card, btnPrimary, btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { LEVEL_META, type AgeGroup, type SupportLevel } from "@/data/clinicalMatrix";
import { GAME_MINUTES, type MovementGame } from "@/data/games";
import type { Practice } from "@/data/paths";
import { say } from "@/lib/media";

export type Feeling = "Enjoyed it" | "It was OK" | "It was hard";
const FEELINGS: { label: Feeling; face: string }[] = [
  { label: "Enjoyed it", face: "😊" },
  { label: "It was OK", face: "😐" },
  { label: "It was hard", face: "😟" },
];

/** A quiet optional timer: no alarm, it just says when the time is up. It waits while paused. */
function GameTimer({ paused }: { paused: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (paused || left === null || left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, paused]);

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

/** General prompting and support notes, shown inside “How to run this step”. */
const PROMPT_TIPS = [
  "Say it once in a few words, then wait a few seconds.",
  "If your child needs help, point or show before you help them do it.",
  "A look, point, sign, picture, sound or word all count.",
];
const LEVEL_TIPS: Record<SupportLevel, string> = {
  level1: "Offer choices and let your child lead where it is safe to.",
  level2: "Use fewer words with a picture, and do the first part together.",
  level3: "One small part is enough. Show it yourself; watching counts.",
};

type Status = "ready" | "active" | "paused";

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
  const [status, setStatus] = useState<Status>("ready");
  const { level } = useProfile();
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
    return () => window.speechSynthesis?.cancel();
  }, [index, feeling]);

  const pause = () => {
    window.speechSynthesis?.cancel();
    document.querySelectorAll("video").forEach((v) => v.pause());
    setStatus("paused");
  };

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
  const current = exercise ? practice : game;
  const count = exercise ? practice.steps.length : game.steps.length;
  const materials = exercise ? practice.materials : game.materials.split(/(?<=\.)\s+/);
  const line = exercise ? practice.say : undefined;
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
          <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-start md:gap-8">
            <StepHero key={`${current.id}-${screen.i}`} id={current.id} step={screen.i + 1} />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span className="rounded-full bg-spruce-700 px-3 py-1 text-white">
                  Step {screen.i + 1} of {count}
                </span>
                <span className="uppercase tracking-wide text-calm-700">
                  {exercise ? "1 of 2 · Exercise" : "2 of 2 · Movement game"}
                </span>
                <span role="status" className="text-ink-soft">
                  {status === "active" ? "In progress" : status === "paused" ? "Paused" : ""}
                </span>
              </p>
              <h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-bold outline-none">
                {current.title}
                <span className="sr-only">
                  , step {screen.i + 1} of {count}
                </span>
              </h2>
              <p className="mt-2 text-lg leading-relaxed sm:text-xl" aria-live="polite">
                {screen.text}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {status === "ready" ? (
                  <button type="button" className={btnPrimary} onClick={() => setStatus("active")}>
                    Start activity
                  </button>
                ) : status === "paused" ? (
                  <button type="button" className={btnPrimary} onClick={() => setStatus("active")}>
                    Resume
                  </button>
                ) : (
                  <>
                    <button type="button" className={btnPrimary} onClick={() => setIndex(index + 1)}>
                      {index === screens.length - 1
                        ? "We finished"
                        : screen.part === "exercise" && screens[index + 1].part === "game"
                          ? "On to the game"
                          : "Next step"}
                    </button>
                    <button type="button" className={btnSecondary} onClick={pause}>
                      Pause
                    </button>
                  </>
                )}
                {index > 0 && status !== "ready" ? (
                  <button type="button" className={btnSecondary} onClick={() => setIndex(index - 1)}>
                    Back
                  </button>
                ) : null}
                <button
                  type="button"
                  className="min-h-12 px-2 font-semibold text-spruce-700 underline underline-offset-4"
                  onClick={onClose}
                >
                  Stop for today
                </button>
              </div>
              {!exercise && status !== "ready" ? (
                <div className="mt-3">
                  <GameTimer paused={status === "paused"} />
                </div>
              ) : null}
              <button
                type="button"
                className={`${btnSecondary} mt-3`}
                onClick={() => say(line ? `${screen.text} You can say: ${line}` : screen.text)}
              >
                <span aria-hidden>🔊</span> Read aloud
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <MaterialChips items={materials} />
            <p className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-3 shadow-card">
              <ShieldCheck aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-clay-700" />
              <span>
                <span className="font-semibold text-clay-700">Stop if: </span>
                {exercise ? practice.stopIf : "Your child pulls away, gets upset or gets too excited. Stopping is fine."}
              </span>
            </p>
            <details className="rounded-2xl border border-line bg-paper px-4 py-2">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">How to run this step</summary>
              <div className="space-y-3 pb-2">
                {line ? (
                  <p>
                    <span className="font-semibold">You can say: </span>“{line}”
                  </p>
                ) : null}
                <ul className="list-disc space-y-1 pl-5">
                  {PROMPT_TIPS.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p>
                  <span className="font-semibold">For this age: </span>
                  {current.ageTip[age]}
                </p>
                <p>
                  <span className="font-semibold">{LEVEL_META[level].short}: </span>
                  {LEVEL_TIPS[level]}
                </p>
              </div>
            </details>
            <StepDemo key={current.id} id={current.id} title={current.title} steps={current.steps} />
          </div>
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
