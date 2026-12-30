"use client";

import { PROTOCOL_META } from "@/data/pathEvidence";
import { StepDemo } from "@/components/StepDemo";
import { useProfile } from "@/context/ProfileContext";
import { ACTIVITY_SYMBOL } from "@/data/activityCards";
import { childAnchor } from "@/data/anchors";
import { LEVEL_META, type AgeGroup, type SupportLevel } from "@/data/clinicalMatrix";
import { GAME_MINUTES, type MovementGame } from "@/data/games";
import type { Practice } from "@/data/paths";
import { ActivityRunner, type Segment } from "@/features/activity/ActivityRunner";

export type Feeling = "Enjoyed it" | "It was OK" | "It was hard";
const FEELINGS: { id: Feeling; label: Feeling; face: string; rating: "good" | "ok" | "hard" }[] = [
  { id: "Enjoyed it", label: "Enjoyed it", face: "😊", rating: "good" },
  { id: "It was OK", label: "It was OK", face: "😐", rating: "ok" },
  { id: "It was hard", label: "It was hard", face: "😟", rating: "hard" },
];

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

/** One exercise, then one movement game, one step on screen at a time. */
export function SessionPlayer({
  practice,
  game,
  age,
  day,
  plan,
  onComplete,
  onClose,
}: {
  practice: Practice;
  game: MovementGame;
  age: AgeGroup;
  day: number;
  /** A one-week plan id; the daily path has none. */
  plan?: string;
  onComplete: (feeling: Feeling, note: string) => void;
  onClose: () => void;
}) {
  const { level } = useProfile();

  const howTo = (ageTip: string, line?: string) => (
    <>
      {line ? (
        <p>
          <span className="font-semibold">You can say: </span>“{line}”
        </p>
      ) : null}
      <ul className="list-disc space-y-1 ps-5">
        {PROMPT_TIPS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p>
        <span className="font-semibold">For this age: </span>
        {ageTip}
      </p>
      <p>
        <span className="font-semibold">{LEVEL_META[level].short}: </span>
        {LEVEL_TIPS[level]}
      </p>
    </>
  );
  const demo = (item: { id: string; title: string; steps: string[] }) => (
    <StepDemo key={item.id} id={item.id} title={item.title} steps={item.steps} />
  );
  const card = (id: string) => ({ label: childAnchor(id, age) ?? "", symbol: ACTIVITY_SYMBOL[id] });

  const segments: Segment[] = [
    {
      id: practice.id,
      title: practice.title,
      partLabel: "1 of 2 · Exercise",
      steps: practice.steps,
      shortSteps: practice.shortSteps,
      materials: practice.materials,
      minutes: practice.minutes,
      stopIf: practice.stopIf,
      say: practice.say,
      why: PROTOCOL_META[practice.protocol].why,
      readSayWithStep: true,
      howTo: howTo(practice.ageTip[age], practice.say),
      extra: demo(practice),
    },
    {
      id: game.id,
      title: game.title,
      partLabel: "2 of 2 · Movement game",
      enterLabel: "On to the game",
      steps: game.steps,
      materials: game.materials.split(/(?<=\.)\s+/),
      minutes: GAME_MINUTES,
      stopIf: "Your child pulls away, gets upset or gets too excited. Stopping is fine.",
      howTo: howTo(game.ageTip[age]),
      extra: demo(game),
    },
  ];

  return (
    <ActivityRunner
      segments={segments}
      record={{ source: plan ? "week" : "today", plan: plan ?? "feel-steady", day, pillar: practice.protocol }}
      startGate
      strip={{ first: card(practice.id), then: card(game.id) }}
      checkIn={{
        title: "How did it go for your child?",
        hint: "Let your child point or tap if they want to.",
        choices: FEELINGS,
      }}
      doneTitle={`Day ${day} done`}
      doneText="You showed up and practised together. That counts, however it went."
      onCheckIn={(choice, note) => onComplete(choice as Feeling, note)}
      onClose={onClose}
    />
  );
}
