"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { StepPicture, hasStepPictures } from "@/components/StepPicture";
import { Card, PageTitle, btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { ACTIVITIES, NEEDS, type Activity, type NeedId } from "@/data/activities";
import { symbolSrc } from "@/data/symbols";
import { fitsAge } from "@/data/ageFit";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { EMPTY_TRIED, TRIED_KEY, addOutcome, isTriedState, workedForUs, type TriedState } from "@/lib/tried";
import { ActivityPlayer } from "./ActivityPlayer";
import { TeenSkills } from "./TeenSkills";

const TIMES = [1, 3, 5] as const;

/** The 3D picture card shown on each need. */
const NEED_CARD: Record<NeedId, string> = {
  calm: "quiet-break",
  wake: "swing-outdoor",
  focus: "listen",
  screen: "screen-time",
  bed: "sleep",
  wait: "transition-wait",
};

const chip = (on: boolean) =>
  `min-h-12 rounded-full border px-5 font-semibold ${
    on ? "border-spruce-700 bg-spruce-700 text-white" : "border-sage-300 bg-paper text-spruce-700"
  }`;

function ActivityCard({
  activity,
  helped,
  picture,
  onOpen,
}: {
  activity: Activity;
  helped: number;
  picture: boolean;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="glass flex h-full w-full items-center gap-4 rounded-3xl p-3 text-start"
      >
        {picture ? (
          <StepPicture id={activity.id} step={1} className="h-24 w-24 shrink-0" />
        ) : (
          <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sage-100 text-3xl">
            {NEEDS.find((n) => n.id === activity.need)?.icon}
          </span>
        )}
        <span>
          <span className="block text-lg font-bold text-ink">{activity.title}</span>
          <span className="block text-sm text-ink-soft">
            {activity.minutes} min{helped ? ` · ⭐ helped ${helped}×` : ""}
          </span>
        </span>
      </button>
    </li>
  );
}

/** "What does your child need right now?" Pick a need, then one short activity. */
export function NowView() {
  const { age } = useProfile();
  const asked = useSearchParams().get("need");
  const [need, setNeed] = useState<NeedId | null>(NEEDS.find((n) => n.id === asked)?.id ?? null);
  const [time, setTime] = useState<(typeof TIMES)[number]>(5);
  const [open, setOpen] = useState<Activity | null>(null);
  const [tried, setTried] = useLocalStorage<TriedState>(TRIED_KEY, EMPTY_TRIED, isTriedState);
  const [message, setMessage] = useState("");

  if (open) {
    return (
      <>
        <h1 className="sr-only">{open.title}</h1>
        <ActivityPlayer
          activity={open}
          age={age}
          onClose={() => setOpen(null)}
          previousNote={tried[open.id]?.note}
          onOutcome={(outcome, note) => {
            setTried((s) => addOutcome(s, open.id, outcome, new Date().toISOString().slice(0, 10), note));
            setMessage(
              outcome === "helped"
                ? `Saved. “${open.title}” is in Worked for us.`
                : "Saved. Every child is different, so try another one next time.",
            );
          }}
        />
      </>
    );
  }

  const list = (items: Activity[]) => (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
      {items.map((a) => (
        <ActivityCard
          key={a.id}
          activity={a}
          helped={tried[a.id]?.helped ?? 0}
          picture={hasStepPictures(age)}
          onOpen={() => {
            setMessage("");
            setOpen(a);
          }}
        />
      ))}
    </ul>
  );
  const worked = workedForUs(tried);
  const matches = ACTIVITIES.filter((a) => a.need === need && a.minutes <= time && fitsAge(a.id, age)).sort(
    (a, b) => (tried[b.id]?.helped ?? 0) - (tried[a.id]?.helped ?? 0),
  );

  return (
    <>
      <PageTitle title="Right now" icon="timer">
        What does your child need? Pick one, then choose a short activity to do together.
      </PageTitle>

      <p role="status" className="min-h-6 font-medium text-spruce-700">
        {message}
      </p>

      <ul aria-label="What your child needs" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {NEEDS.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              aria-pressed={need === n.id}
              onClick={() => {
                setNeed(n.id);
                // Bring the activities into view; on a phone they start below the six choices.
                requestAnimationFrame(() => document.getElementById("matches")?.scrollIntoView({ block: "start" }));
              }}
              className={`flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-3xl p-3 text-center font-bold ${
                need === n.id ? "bg-spruce-700 text-white" : "glass text-spruce-800"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local card, saved for offline use */}
              <img src={symbolSrc(NEED_CARD[n.id])} alt="" width={96} height={96} className="h-24 w-24 rounded-2xl" />
              {n.label}
            </button>
          </li>
        ))}
      </ul>

      {need ? (
        <section className="mt-6" aria-labelledby="matches">
          <h2 id="matches" className="text-2xl font-bold">
            {NEEDS.find((n) => n.id === need)?.label}
          </h2>
          <div role="group" aria-label="How much time you have" className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-ink-soft">I have</span>
            {TIMES.map((t) => (
              <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={chip(time === t)}>
                {t} min
              </button>
            ))}
          </div>
          {matches.length ? (
            list(matches)
          ) : (
            <p className="mt-3 text-ink-soft">Nothing that short here yet. Choose a little more time.</p>
          )}
        </section>
      ) : null}

      {worked.length ? (
        <section className="mt-8" aria-labelledby="worked">
          <h2 id="worked" className="text-2xl font-bold">
            <span aria-hidden>⭐ </span>Worked for us
          </h2>
          {list(worked.map((w) => w.activity))}
        </section>
      ) : null}

      {age === "teen" ? <TeenSkills /> : null}

      <Card className="mt-8">
        <p className="text-sm text-ink-soft">
          These are comfort, play and coping ideas. They are not a treatment for autism. If distress is new,
          severe or unexplained, check for pain or illness and speak to your child’s clinician.
        </p>
        <button type="button" className={`${btnSecondary} mt-3`} onClick={() => window.scrollTo(0, 0)}>
          Back to the top
        </button>
      </Card>
    </>
  );
}
