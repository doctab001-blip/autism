import type { ClinicalProfile, PrognosisPillar } from "@/data/clinicalMatrix";
import type { ConcernId } from "@/data/intake";
import { CONCERNS } from "@/data/intake";

/**
 * Turns the saved profile (age × level) and the parent's top concerns into plan cards.
 * Almost all the steps come straight from the existing, reviewed clinicalMatrix text.
 * The only new wording here is the "aim" line for each goal, the checkpoint labels,
 * and the home-safety steps (marked as general tips).
 */

export interface PlanLink {
  href: string;
  label: string;
}

export interface PlanGoal {
  id: ConcernId;
  title: string;
  symbolText: string;
  /** Intended benefit, in cautious wording. Never a promise of an outcome. */
  aim: string;
  steps: string[];
  /** What might show up first, from the profile's existing prognosis text. */
  firstSign?: string;
  note?: string;
  links: PlanLink[];
}

export const CHECKPOINTS = [
  {
    weeks: "Weeks 1–2",
    title: "Establish the routine",
    text: "Pick one or two steps and do them at the same time each day. There is no need to look for results yet.",
  },
  {
    weeks: "Weeks 3–6",
    title: "Build consistency",
    text: "Keep the same steps. Once a week, note one small thing that has become easier.",
  },
  {
    weeks: "Weeks 6–8",
    title: "Review progress",
    text: "Look at the tracker and the Progress page. Keep what helps, change what does not, and share it with your therapist or doctor.",
  },
] as const;

const TOOLS = {
  board: { href: "/board", label: "Open the First–Then board" },
  tracker: { href: "/tracker", label: "Log it in the tracker" },
  safety: { href: "/safety", label: "Safety and red flags" },
  environment: { href: "/environment", label: "Set up the environment" },
} satisfies Record<string, PlanLink>;

const pillarFor = (id: ConcernId): PrognosisPillar | null => {
  switch (id) {
    case "transitions":
    case "safety":
      return "behavior";
    case "communication":
    case "social-play":
      return "speech";
    case "sensory":
    case "sleep":
    case "mealtime":
      return "sensory";
    default:
      return null;
  }
};

const withDetail = (title: string, detail: string) => `${title}: ${detail}`;

export function buildGoal(profile: ClinicalProfile, id: ConcernId): PlanGoal {
  const label = CONCERNS.find((c) => c.id === id)?.label ?? id;
  const pillar = pillarFor(id);
  const firstSign = pillar ? profile.prognosis[pillar].firstEffect : undefined;
  const base = { id, title: label, firstSign };

  switch (id) {
    case "transitions":
      return {
        ...base,
        symbolText: "timer transition",
        aim: "Aims to ease distress when plans or activities change.",
        steps: profile.behavior.proactive.slice(0, 3),
        links: [TOOLS.board, TOOLS.tracker],
      };
    case "communication":
      return {
        ...base,
        symbolText: "help request",
        aim: "Supports your child to ask, refuse and choose in their own way, with words, signs, pictures or a device.",
        steps: [...profile.speech.manding.slice(0, 2), ...profile.speech.aac.slice(0, 1)],
        links: [TOOLS.board, TOOLS.tracker],
      };
    case "sleep": {
      const rest = profile.routine.filter((r) => r.pillar === "rest").slice(0, 2);
      return {
        ...base,
        symbolText: "sleep bedtime",
        aim: "Aims to make bedtime more predictable and calm.",
        steps: [...rest.map((r) => withDetail(r.title, r.detail)), ...profile.sensory.regulation.slice(0, 1)],
        note: "If your child takes a long time to fall asleep most nights, snores loudly, or seems to stop breathing in sleep, ask your doctor. The Safety page has a short check.",
        links: [TOOLS.safety, TOOLS.tracker],
      };
    }
    case "mealtime": {
      const meals = profile.routine
        .filter((r) => /breakfast|lunch|dinner|snack|meal|eat/i.test(r.title))
        .slice(0, 2);
      return {
        ...base,
        symbolText: "meal eat",
        aim: "Aims to make mealtimes calmer and, at your child’s pace, widen what they will try.",
        steps: [
          ...meals.map((r) => withDetail(r.title, r.detail)),
          ...profile.sensory.avoiding.slice(0, 1),
        ],
        note: "If your child eats a very narrow range of foods or is losing weight, ask for a feeding check before removing any foods.",
        links: [TOOLS.safety, TOOLS.tracker],
      };
    }
    case "sensory":
      return {
        ...base,
        symbolText: "headphones quiet calm",
        aim: "Aims to ease overload and support comfort and taking part in daily life.",
        steps: profile.sensory.regulation.slice(0, 3),
        links: [TOOLS.environment, TOOLS.tracker],
      };
    case "toileting": {
      const skill = profile.adl.skills.find((s) => /toilet/i.test(s.name));
      return {
        ...base,
        symbolText: "toilet",
        aim: "Supports toilet skills one small step at a time.",
        steps: skill ? skill.steps.slice(0, 5) : profile.adl.skills.slice(0, 1).flatMap((s) => s.steps.slice(0, 4)),
        links: [TOOLS.board, TOOLS.tracker],
      };
    }
    case "social-play":
      return {
        ...base,
        symbolText: "play social",
        aim: "Supports shared play and connection in ways your child enjoys.",
        steps: profile.social.strategies.slice(0, 3),
        links: [TOOLS.board, TOOLS.tracker],
      };
    case "safety":
      return {
        ...base,
        symbolText: "shoes outing",
        aim: "Aims to lower risks around exits, roads and wandering.",
        steps: [
          "Make exits harder to open alone, for example a door chime, a high latch or an alarm.",
          "Practise a “stop” picture or sign in safe, playful games, and hold hands near roads.",
          "Tell neighbours and school who to call, and keep a recent photo and contact card for your child.",
        ],
        note: "These are general home-safety tips. Ask your child’s therapist for a plan that fits your home.",
        links: [TOOLS.safety, TOOLS.tracker],
      };
  }
}

export function buildPlan(profile: ClinicalProfile, concerns: ConcernId[]): PlanGoal[] {
  return concerns.map((id) => buildGoal(profile, id));
}
