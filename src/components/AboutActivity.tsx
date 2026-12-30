"use client";

import { useProfile } from "@/context/ProfileContext";
import { ACTIVITIES } from "@/data/activities";
import { fitsAge } from "@/data/ageFit";
import { MOVEMENT_GAMES } from "@/data/games";
import { LEARNING, similarTo } from "@/data/learning";
import { PRACTICES } from "@/data/paths";

const TITLES: Record<string, string> = Object.fromEntries(
  [...Object.values(PRACTICES), ...MOVEMENT_GAMES, ...ACTIVITIES].map((a) => [a.id, a.title]),
);

/** For the parent, closed until opened, so the child’s screen stays quiet. */
export function AboutActivity({ id }: { id: string }) {
  const { age } = useProfile();
  const about = LEARNING[id];
  if (!about) return null;
  return (
    <details key={id} className="rounded-2xl border border-line bg-paper px-4 py-2">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">About this activity</summary>
      <dl className="space-y-2 pb-2">
        <div>
          <dt className="font-semibold">What you’re gaining</dt>
          <dd>{about.gain}</dd>
        </div>
        <div>
          <dt className="font-semibold">Why do it</dt>
          <dd>{about.why}</dd>
        </div>
        <div>
          <dt className="font-semibold">Similar activities to try</dt>
          <dd>{similarTo(id, age, fitsAge).map((o) => TITLES[o]).join(" · ")}</dd>
        </div>
      </dl>
    </details>
  );
}
