"use client";

import { ActivityRunner } from "@/features/activity/ActivityRunner";
import { PILLAR_META, type RoutineBlock } from "@/data/clinicalMatrix";
import { symbolForBlock } from "@/data/symbolPairs";
import { RATINGS } from "@/lib/checkins";

/** One block of the daily routine in the shared runner: its own line, a timer, then a check-in. */
export function RoutinePlayer({ block, onClose }: { block: RoutineBlock; onClose: () => void }) {
  const slug = block.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <ActivityRunner
      record={{ source: "routine" }}
      segments={[
        {
          id: `routine-${slug}`,
          title: block.title,
          steps: [block.detail],
          materials: [],
          minutes: block.minutes,
          symbol: symbolForBlock(block.title, block.pillar),
          stopIf: "Your child is very upset. Stop, stay close and try again another time.",
          howTo: (
            <p>
              {PILLAR_META[block.pillar].label}, about {block.minutes} minutes. Adjust it to your family’s day.
            </p>
          ),
        },
      ]}
      checkIn={{
        title: "How did it go?",
        hint: "Saved to your Tracker, on this device only.",
        choices: RATINGS.map((r) => ({ ...r, rating: r.id })),
        closeWithoutSaving: true,
      }}
      doneTitle="Saved"
      doneText="Every day is different. What you noticed is useful either way."
      onCheckIn={() => {}}
      onClose={onClose}
    />
  );
}
