"use client";

import { useState } from "react";
import { Card, btnPrimary, btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { ACTIVITIES } from "@/data/activities";
import { ActivityPlayer } from "@/features/now/ActivityPlayer";
import { EMPTY_TRIED, TRIED_KEY, addOutcome, isTriedState, type TriedState } from "@/lib/tried";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useToday } from "@/lib/useToday";

/** The date hard-day mode was switched on, so it switches itself off the next day. */
const KEY = "homepath.hardDay.v1";
const isDate = (v: unknown): v is string => typeof v === "string";

/** Two quiet, one-minute “calm” activities, each cut to its first two steps. */
const SHORT = ["quiet-hands", "wall-push"].flatMap((id) => {
  const a = ACTIVITIES.find((x) => x.id === id);
  return a ? [{ ...a, steps: a.steps.slice(0, 2) }] : [];
});

export function useHardDay() {
  const [date, setDate] = useLocalStorage(KEY, "", isDate);
  const today = useToday();
  const stamp = today ? new Date(today).toDateString() : "";
  const on = !!stamp && date === stamp;
  return { on, toggle: () => setDate(on ? "" : stamp) };
}

export function HardDayToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onToggle} className={on ? btnPrimary : btnSecondary}>
      <span aria-hidden>🌿 </span>
      {on ? "Hard-day mode is on (tap to turn off)" : "Hard day? Make today tiny"}
    </button>
  );
}

export function HardDayPlan() {
  const { age } = useProfile();
  const [open, setOpen] = useState("");
  const [tried, setTried] = useLocalStorage<TriedState>(TRIED_KEY, EMPTY_TRIED, isTriedState);
  const activity = SHORT.find((a) => a.id === open);

  if (activity) {
    return (
      <ActivityPlayer
        activity={activity}
        age={age}
        previousNote={tried[activity.id]?.note}
        onClose={() => setOpen("")}
        onOutcome={(outcome, note) =>
          setTried((s) => addOutcome(s, activity.id, outcome, new Date().toISOString().slice(0, 10), note))
        }
      />
    );
  }

  return (
    <Card>
      <h2 className="text-2xl font-bold">Today can be tiny</h2>
      <p className="mt-2 text-ink-soft">
        Pick one; each is just two short steps. Or simply sit nearby. Nothing is marked as missed, and your plan waits for you.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {SHORT.map((a) => (
          <li key={a.id}>
            <button type="button" className={`${btnSecondary} w-full`} onClick={() => setOpen(a.id)}>
              {a.title}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
