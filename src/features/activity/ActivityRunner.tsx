"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AboutActivity } from "@/components/AboutActivity";
import { CalmTimer } from "@/components/CalmTimer";
import { Icon3D } from "@/components/Icon3D";
import { MaterialChips } from "@/components/MaterialChips";
import { CardStrip } from "@/components/PictureCard";
import { StepHero } from "@/components/StepHero";
import { StopIf } from "@/components/StopIf";
import { Card, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { useHardDay } from "@/features/path/HardDay";
import { resolveActivityForProfile, struggledLately, type Today } from "@/lib/adapt";
import { MOODS, SENSORY_LOADS, SLEEP_QUALITIES, type AbcOptionLabel } from "@/lib/abc";
import { CHECKINS_KEY, EMPTY_CHECKINS, isCheckInList, type CheckIn, type CheckInTags, type Rating } from "@/lib/checkins";
import { uid } from "@/lib/id";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { ACTIVITY_SYMBOL } from "@/data/activityCards";
import { ACTIVITY_FIRST_THEN, childAnchor, type FirstThenPair } from "@/data/anchors";
import { symbolSrc } from "@/data/symbols";
import { cardFor } from "@/data/ageFit";
import { playChime } from "@/lib/chime";
import { say, stopSpeaking } from "@/lib/media";
import { useBoardPrefs } from "./useBoardPrefs";

/** One activity, or one part of a session. */
export interface Segment {
  id: string;
  title: string;
  /** For example “1 of 2 · Exercise”. */
  partLabel?: string;
  steps: string[];
  materials: string[];
  minutes: number;
  stopIf: string;
  /** Steps kept in the short version. Without it the activity is never shortened. */
  shortSteps?: number[];
  /** One plain line on why the activity is here. */
  why?: string;
  /** A short line the parent can say. */
  say?: string;
  /** Read the line along with each step, as the recordings for sessions do. */
  readSayWithStep?: boolean;
  /** Contents of “How to run this step”. */
  howTo: ReactNode;
  extra?: ReactNode;
  /** Picture card to show when the part has no step pictures of its own. */
  symbol?: string;
  /** Label on the button that leads into this part from the one before. */
  enterLabel?: string;
}

export interface Choice {
  id: string;
  label: string;
  face: string;
  rating: Rating;
}

/** Where a check-in came from, saved with it. */
export type CheckInSource = Pick<CheckIn, "source" | "plan" | "day" | "pillar">;

const TAGS: { key: "sleep" | "mood" | "sensory"; label: string; options: AbcOptionLabel[] }[] = [
  { key: "sleep", label: "Sleep last night", options: SLEEP_QUALITIES },
  { key: "mood", label: "Mood", options: MOODS },
  { key: "sensory", label: "Sensory load", options: SENSORY_LOADS },
];

type Phase = "steps" | "allDone" | "checkIn" | "saved";
type Status = "ready" | "active" | "paused";

const BREAK_CARDS = ["quiet-break", "deep-breathing", "hug-comfort", "rest-beanbag", "all-done"];

const linkButton = "min-h-12 px-2 font-semibold text-spruce-700 underline underline-offset-4";

function Picture({ id, size = "h-14 w-14" }: { id: string | undefined; size?: string }) {
  const { age } = useProfile();
  const src = symbolSrc(cardFor(id, age));
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- small local card, saved for offline use
    <img src={src} alt="" className={`${size} shrink-0 rounded-2xl`} />
  ) : null;
}

/** “First this, then that” as two picture cards. */
function FirstThenStrip({ pair, now }: { pair: FirstThenPair; now?: "first" | "then" }) {
  return (
    <ol aria-label="First, then" className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2">
      {(["first", "then"] as const).map((key) => (
        <li
          key={key}
          aria-current={now === key ? "step" : undefined}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-2 text-center sm:flex-row sm:text-start ${key === "then" ? "col-start-3" : "col-start-1 row-start-1"} ${
            now === key ? "border-spruce-700 bg-sage-50" : "border-line bg-paper"
          }`}
        >
          <Picture id={pair[key].symbol} size="h-12 w-12" />
          <span className="min-w-0 break-words leading-tight">
            <span className="block text-xs font-bold uppercase tracking-wide text-calm-700">
              {key === "first" ? "First" : "Then"}
            </span>
            <span className="font-semibold">{pair[key].label}</span>
          </span>
        </li>
      ))}
      <li aria-hidden className="col-start-2 row-start-1 self-center text-2xl text-sage-500">
        ➜
      </li>
    </ol>
  );
}

/**
 * Every guided activity runs through here: one step at a time, a watchable timer,
 * “All done”, then the check-in. Stopping early offers a calm break first.
 */
export function ActivityRunner({
  segments,
  startGate = false,
  strip,
  checkIn,
  doneTitle,
  doneText,
  previousNote,
  record,
  onCheckIn,
  onClose,
}: {
  segments: Segment[];
  /** Ask for a tap on “Start activity” before moving through the steps. */
  startGate?: boolean;
  strip?: FirstThenPair;
  checkIn: { title: string; hint: string; choices: Choice[]; closeWithoutSaving?: boolean };
  doneTitle: string;
  doneText: string;
  previousNote?: string;
  record: CheckInSource;
  onCheckIn: (choice: string, note: string) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("steps");
  const [status, setStatus] = useState<Status>(startGate ? "ready" : "active");
  const [stopped, setStopped] = useState(false);
  const [note, setNote] = useState("");
  const [tags, setTags] = useState<CheckInTags>({});
  const [savedId, setSavedId] = useState("");
  const [checkIns, setCheckIns] = useLocalStorage<CheckIn[]>(CHECKINS_KEY, EMPTY_CHECKINS, isCheckInList);
  const { age, level } = useProfile();
  const heading = useRef<HTMLHeadingElement>(null);
  const breakHeading = useRef<HTMLHeadingElement>(null);

  const [today, setToday] = useState<Today>("suggested");
  const hardDay = useHardDay().on;
  // Daily routine blocks keep their own length: it is part of the family’s routine.
  const shaped = segments.map((s) => {
    const shape = resolveActivityForProfile(s, { age, level, hardDay }, record.source === "routine" ? "full" : today);
    return {
      ...s,
      steps: shape.steps.map((i) => s.steps[i]),
      /** Where each shown step sits in the full activity, for its picture. */
      positions: shape.steps,
      minutes: shape.timerSeconds / 60,
      cueDensity: shape.cueDensity,
    };
  });
  const shortened = shaped.some((s, n) => s.steps.length < segments[n].steps.length);
  const offerShort =
    today === "suggested" &&
    !shortened &&
    segments.some((s) => s.shortSteps) &&
    record.source !== "routine" &&
    struggledLately(checkIns, segments[0].id);

  const screens = shaped.flatMap((segment, part) => segment.steps.map((text, i) => ({ segment, part, text, i })));
  const screen = screens[index];
  const { segment } = screen;
  const count = segment.steps.length;
  const last = index === screens.length - 1;
  const symbol = segment.symbol ?? ACTIVITY_SYMBOL[segment.id];
  const anchor = childAnchor(segment.id, age) ?? segment.title;
  const { sound, recording } = useBoardPrefs(symbol);
  const pair = strip ?? ACTIVITY_FIRST_THEN[segment.id];

  // Keyboard and screen-reader users follow along as the screen changes.
  useEffect(() => {
    (stopped ? breakHeading : heading).current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index, phase, stopped]);
  useEffect(() => () => stopSpeaking(), []);

  const quiet = () => {
    stopSpeaking();
    document.querySelectorAll("video").forEach((v) => v.pause());
  };
  const go = (next: number) => {
    quiet();
    setIndex(next);
  };
  const finish = () => {
    quiet();
    playChime("celebrate", sound);
    setPhase("allDone");
  };
  /** One record per activity or session, in the parent’s own storage. */
  const saveCheckIn = (completed: boolean, rating?: Rating) => {
    const id = uid();
    const food = tags.food?.trim();
    setCheckIns((list) => [
      ...list,
      {
        ...record,
        ...tags,
        food: food || undefined,
        id,
        at: new Date().toISOString(),
        age,
        level,
        activityId: segments[0].id,
        title: segments[0].title,
        stepsDone: completed ? screens.length : index + 1,
        stepsTotal: screens.length,
        completed,
        ...(rating ? { rating } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      },
    ]);
    setSavedId(id);
  };
  const choose = (choice: Choice) => {
    if (sound) say(choice.label);
    saveCheckIn(true, choice.rating);
    setPhase("saved");
    onCheckIn(choice.id, note.trim());
  };

  if (phase === "allDone") {
    return (
      <Card>
        <div className="flex flex-col items-center gap-4 text-center">
          <Picture id="all-done" size="h-40 w-40" />
          <h2 ref={heading} tabIndex={-1} className="text-4xl font-bold outline-none">
            <span aria-hidden>✓ </span>All done!
          </h2>
          <button type="button" className={btnSecondary} onClick={() => say("All done")}>
            <span aria-hidden>🔊</span> Read aloud
          </button>
          <button type="button" className={btnPrimary} onClick={() => setPhase("checkIn")}>
            Continue to check-in
          </button>
        </div>
      </Card>
    );
  }

  if (phase === "checkIn") {
    return (
      <Card>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
          {checkIn.title}
        </h2>
        <p className="mt-1 text-ink-soft">{checkIn.hint}</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {checkIn.choices.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${btnSecondary} !flex-col !rounded-2xl !px-2 !py-4 text-center`}
              onClick={() => choose(c)}
            >
              <span aria-hidden className="text-4xl">
                {c.face}
              </span>
              {c.label}
            </button>
          ))}
        </div>
        <label htmlFor="quick-note" className="mt-5 block font-semibold">
          Add quick note <span className="font-normal text-ink-soft">(optional, saved when you tap a card)</span>
        </label>
        <textarea
          id="quick-note"
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. noisy room, hungry, tired"
          className={`${inputClass} mt-2`}
        />
        <details className="mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
            Sleep, mood, sensory and food
          </summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {TAGS.map((t) => (
              <label key={t.key} className="block">
                <span className="mb-1 block font-semibold">{t.label}</span>
                <select
                  className={inputClass}
                  value={tags[t.key] ?? ""}
                  onChange={(e) => setTags((old) => ({ ...old, [t.key]: e.target.value || undefined }))}
                >
                  <option value="">Not recorded</option>
                  {t.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label className="block">
              <span className="mb-1 block font-semibold">Food / meals</span>
              <input
                className={inputClass}
                maxLength={120}
                value={tags.food ?? ""}
                onChange={(e) => setTags((old) => ({ ...old, food: e.target.value }))}
              />
            </label>
          </div>
        </details>
        {checkIn.closeWithoutSaving ? (
          <button type="button" className={`${btnSecondary} mt-4`} onClick={onClose}>
            Close without saving
          </button>
        ) : null}
      </Card>
    );
  }

  if (phase === "saved") {
    return (
      <Card>
        <div className="flex flex-col items-center gap-4 text-center">
          <Icon3D name="milestone" size={96} />
          <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
            <span aria-hidden>⭐ </span>
            {doneTitle}
          </h2>
          <p className="max-w-md text-lg text-ink-soft">{doneText}</p>
          <button type="button" className={btnPrimary} onClick={onClose}>
            Close
          </button>
          <Link href={`/tracker?checkin=${savedId}`} className={`${linkButton} inline-flex items-center`}>
            Add what happened (ABC) in the Tracker
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <>
      {stopped ? (
        <Card>
          <h2 ref={breakHeading} tabIndex={-1} className="text-2xl font-bold outline-none">
            Pause and calm down
          </h2>
          <p className="mt-1 text-ink-soft">Stopping is fine. Stay close, keep your voice low and offer a break.</p>
          <CardStrip className="mt-4" title="Break cards" ids={BREAK_CARDS} />
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/board" className={btnSecondary}>
              Open the child board
            </Link>
            <Link href="/safety" className={btnSecondary}>
              Safety and red flags
            </Link>
          </div>
          <label htmlFor="stop-note" className="mt-5 block font-semibold">
            Add quick note <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <textarea
            id="stop-note"
            rows={2}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={`${inputClass} mt-2`}
          />
          <p className="mt-2 text-sm text-ink-soft">
            Finishing notes this visit as “stopped early” in your Tracker, on this device only.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={btnPrimary}
              onClick={() => {
                if (status !== "ready") saveCheckIn(false);
                onClose();
              }}
            >
              Finish for today
            </button>
            <button type="button" className={linkButton} onClick={() => setStopped(false)}>
              Go back to the activity
            </button>
          </div>
        </Card>
      ) : null}

      {/* Kept mounted behind the break card so the step and timer are not lost. */}
      <div hidden={stopped}>
        <Card>
          <progress
            className="h-2 w-full appearance-none overflow-hidden rounded-full bg-line accent-[#244b8a] [&::-moz-progress-bar]:bg-[#244b8a] [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-[#244b8a]"
            max={screens.length}
            value={index + 1}
            aria-label="Activity progress"
          />
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            <span aria-hidden className="flex flex-wrap gap-1.5">
              {segment.steps.map((s, i) => (
                <span
                  key={s}
                  className={`h-2.5 rounded-full ${i === screen.i ? "w-7 bg-spruce-700" : i < screen.i ? "w-2.5 bg-sage-500" : "w-2.5 bg-sage-200"}`}
                />
              ))}
            </span>
            <span className="rounded-full bg-spruce-700 px-3 py-1 text-white">
              Step {screen.i + 1} of {count}
            </span>
            {segment.partLabel ? <span className="uppercase tracking-wide text-calm-700">{segment.partLabel}</span> : null}
            <span role="status" className="text-ink-soft">
              {!startGate || status === "ready" ? "" : status === "paused" ? "Paused" : "In progress"}
            </span>
          </div>

          {/* Offered only on the first step, so the step count never shifts mid-activity. */}
          {index === 0 && (shortened || offerShort || today !== "suggested") ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-sage-50 px-4 py-2">
              <p className="min-w-[12rem] flex-1 text-sm">
                {offerShort
                  ? "The last two times were hard. A shorter version might help today."
                  : shortened
                    ? "Showing the short version today."
                    : today === "full"
                      ? "Showing every step."
                      : "Showing the short version today."}
              </p>
              {offerShort ? (
                <button type="button" className={btnSecondary} onClick={() => setToday("short")}>
                  Try the short version
                </button>
              ) : (
                <button type="button" className={btnSecondary} onClick={() => setToday(shortened ? "full" : "suggested")}>
                  {shortened ? "Show all steps" : "Undo"}
                </button>
              )}
            </div>
          ) : null}

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-start md:gap-8">
            {segment.symbol ? (
              <div className="mx-auto">
                <Picture id={segment.symbol} size="h-40 w-40 md:h-64 md:w-64" />
              </div>
            ) : (
              <StepHero key={`${segment.id}-${screen.i}`} id={segment.id} step={segment.positions[screen.i] + 1} />
            )}
            <div className="min-w-0 break-words">
              <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
                {segment.title}
                <span className="sr-only">
                  , step {screen.i + 1} of {count}
                </span>
              </h2>

              {/* Phones: the start button stays near the top, without scrolling. */}
              {status === "ready" ? (
                <button type="button" className={`${btnPrimary} mt-2 w-full md:!hidden`} onClick={() => setStatus("active")}>
                  Start activity
                </button>
              ) : null}

              {/* For the child: a picture, a few words and a voice. */}
              <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl border border-calm-200 bg-calm-50 p-3">
                <Picture id={symbol} />
                <p className="min-w-[10rem] flex-1 text-3xl font-bold leading-tight">{anchor}</p>
                <button type="button" className={btnSecondary} onClick={() => say(anchor)}>
                  <span aria-hidden>🔊</span> Read aloud
                </button>
                {recording ? (
                  <button type="button" className={btnSecondary} onClick={() => say(recording.label, recording.voice)}>
                    <span aria-hidden>▶</span> Your recording: {recording.label}
                  </button>
                ) : null}
              </div>
              {strip ? <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Today’s order</p> : null}
              {pair ? <FirstThenStrip pair={pair} now={strip ? (screen.part === 0 ? "first" : "then") : undefined} /> : null}

              {/* For the parent: the coaching sentence. */}
              <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-ink-soft">For you</p>
              <p className="text-lg leading-relaxed" aria-live="polite">
                {screen.text}
              </p>
              <button type="button" className={`${linkButton} !px-0`} onClick={() =>
                  say(segment.readSayWithStep && segment.say ? `${screen.text} You can say: ${segment.say}` : screen.text)
                }>
                Read this step to me
              </button>
              {segment.say ? (
                <p className="flex flex-wrap items-center gap-x-3">
                  <span>
                    <span className="font-semibold">You can say: </span>“{segment.say}”
                  </span>
                  <button type="button" className={linkButton} onClick={() => say(segment.say!)}>
                    Hear it
                  </button>
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {status === "ready" ? (
                  <button type="button" className={`${btnPrimary} max-md:!hidden`} onClick={() => setStatus("active")}>
                    Start activity
                  </button>
                ) : status === "paused" ? (
                  <button type="button" className={btnPrimary} onClick={() => setStatus("active")}>
                    Resume
                  </button>
                ) : (
                  <>
                    <button type="button" className={btnPrimary} onClick={() => (last ? finish() : go(index + 1))}>
                      {last ? "We finished" : (screens[index + 1].part !== screen.part && screens[index + 1].segment.enterLabel) || "Next step"}
                    </button>
                    {startGate ? (
                      <button
                        type="button"
                        className={btnSecondary}
                        onClick={() => {
                          quiet();
                          setStatus("paused");
                        }}
                      >
                        Pause
                      </button>
                    ) : null}
                  </>
                )}
                {index > 0 && status !== "ready" ? (
                  <button type="button" className={btnSecondary} onClick={() => go(index - 1)}>
                    Back
                  </button>
                ) : null}
                <button
                  type="button"
                  className={linkButton}
                  onClick={() => {
                    quiet();
                    if (status === "active" && startGate) setStatus("paused");
                    setStopped(true);
                  }}
                >
                  Stop for today
                </button>
              </div>
              <p className="mt-2 text-sm text-ink-soft">
                {segment.why && segment.cueDensity === "balanced" ? (
                  <>
                    <span className="font-semibold">Why this: </span>
                    {segment.why}{" "}
                  </>
                ) : null}
                <Link href="/safety" className="inline-flex min-h-11 items-center font-semibold text-spruce-700 underline">
                  Safety guide
                </Link>
              </p>
              {previousNote ? (
                <p className="mt-2 text-sm text-ink-soft">
                  <span className="font-semibold">Your last note: </span>
                  {previousNote}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {segment.minutes <= 30 ? (
              <details className="rounded-2xl border border-line bg-paper px-4 py-2">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">
                  Timer ({segment.minutes} min)
                </summary>
                <div className="pb-2">
                  <CalmTimer key={`${segment.id}-${segment.minutes}`} minutes={segment.minutes} sound={sound} hold={status === "paused" || stopped} />
                </div>
              </details>
            ) : null}
            {segment.extra ? (
              <details key={`demo-${segment.id}`} className="rounded-2xl border border-line bg-paper px-4 py-2">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">
                  Show an example (video or pictures)
                </summary>
                <div className="pb-2">{segment.extra}</div>
              </details>
            ) : null}
            <AboutActivity id={segment.id} />
            {segment.materials.length ? <MaterialChips items={segment.materials} /> : null}
            <StopIf>{segment.stopIf}</StopIf>
            <details key={segment.id} className="rounded-2xl border border-line bg-paper px-4 py-2">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">How to run this step</summary>
              <div className="space-y-3 pb-2">{segment.howTo}</div>
            </details>
          </div>
        </Card>
      </div>
    </>
  );
}
