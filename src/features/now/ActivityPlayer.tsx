"use client";

import { ChildVoice, EvidenceBadge } from "@/components/Evidence";
import type { Activity } from "@/data/activities";
import type { AgeGroup } from "@/data/clinicalMatrix";
import { PROTOCOL_META } from "@/data/pathEvidence";
import { hasVideo, StepDemo } from "@/components/StepDemo";
import { ActivityRunner } from "@/features/activity/ActivityRunner";
import type { Outcome } from "@/lib/tried";

const OUTCOMES: { id: Outcome; label: string; face: string; rating: "good" | "ok" | "hard" }[] = [
  { id: "helped", label: "It helped", face: "😊", rating: "good" },
  { id: "partly", label: "A little", face: "😐", rating: "ok" },
  { id: "no", label: "Not today", face: "😟", rating: "hard" },
];

/** A “Right now” activity in the shared runner, ending with “did it help?”. */
export function ActivityPlayer({
  activity,
  age,
  previousNote,
  onOutcome,
  onClose,
}: {
  activity: Activity;
  age: AgeGroup;
  previousNote?: string;
  onOutcome: (outcome: Outcome, note: string) => void;
  onClose: () => void;
}) {
  const meta = PROTOCOL_META[activity.protocol];
  return (
    <ActivityRunner
      record={{ source: "now", pillar: activity.protocol }}
      segments={[
        {
          id: activity.id,
          title: activity.title,
          steps: activity.steps,
          materials: [activity.materials],
          minutes: activity.minutes,
          stopIf: activity.stopIf,
          say: activity.say,
          why: meta.why,
          // Shown only once this activity has a video; the step pictures are already on screen.
          extra: hasVideo(activity.id) ? <StepDemo id={activity.id} title={activity.title} steps={activity.steps} /> : undefined,
          howTo: (
            <>
              <p>
                <span className="font-semibold">For this age: </span>
                {activity.ageTip[age]}
              </p>
              <EvidenceBadge level={meta.evidence} />
              <ChildVoice protocol={activity.protocol} />
            </>
          ),
        },
      ]}
      checkIn={{
        title: "Did it help?",
        hint: "Your answer builds your own “Worked for us” list on this device.",
        choices: OUTCOMES,
        closeWithoutSaving: true,
      }}
      doneTitle="Saved"
      doneText="Every child is different. What you noticed is useful either way."
      previousNote={previousNote}
      onCheckIn={(choice, note) => onOutcome(choice as Outcome, note)}
      onClose={onClose}
    />
  );
}
