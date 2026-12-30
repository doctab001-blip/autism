import type { AgeGroup } from "@/data/clinicalMatrix";
import { fitsAge } from "@/data/ageFit";
import { ACTIVITIES } from "@/data/activities";
import { MOVEMENT_GAMES, type MovementGame } from "@/data/games";
import { PRACTICES, type Practice } from "@/data/paths";

/**
 * One-week plans on a single theme. They reuse the daily practices and "Right now"
 * activities, so there is one copy of each instruction to review.
 */

export interface WeekDay {
  practice: string;
  game: string;
}

export interface WeekPlan {
  id: "asking" | "bedtime-screens";
  title: string;
  summary: string;
  milestone: string;
  /** Six practice days; day 7 is rest and review. */
  days: WeekDay[];
}

const d = (practice: string, game: string): WeekDay => ({ practice, game });

export const WEEK_PLANS: WeekPlan[] = [
  {
    id: "asking",
    title: "Asking and communicating",
    summary: "Six short days of making it easy to ask. A look, point, sign, card, sound or word all count.",
    milestone: "My child asked for something in their own way.",
    days: [
      d("chooseTwo", "rollBack"),
      d("askWithCard", "copyMe"),
      d("waitAndSay", "rollBack"),
      d("chooseTwo", "copyMe"),
      d("askWithCard", "delivery"),
      d("waitAndSay", "copyMe"),
    ],
  },
  {
    id: "bedtime-screens",
    title: "Bedtime and screens",
    summary: "Three days on leaving a screen, then three on winding down. Do the bedtime days in the evening.",
    milestone: "We had one screen goodbye or one bedtime that went more gently.",
    days: [
      d("say-goodbye", "delivery"),
      d("next-picture", "copyMe"),
      d("carry-mission", "stopGo"),
      d("dim-down", "slowStretch"),
      d("day-pictures", "slowStretch"),
      d("goodnight-round", "slowStretch"),
    ],
  },
];

/** A daily practice, or a "Right now" activity shaped like one. */
export function planPractice(wanted: string, age: AgeGroup = "early"): Practice {
  // Teenagers get the nearest activity worded for them.
  const id = fitsAge(wanted, age) ? wanted : "dim-down";
  if (PRACTICES[id]) return PRACTICES[id];
  const a = ACTIVITIES.find((x) => x.id === id)!;
  const bed = a.need === "bed";
  return {
    id: a.id,
    title: a.title,
    minutes: a.minutes,
    skill: bed ? "Winding down" : "Leaving the screen",
    protocol: a.protocol,
    icon: bed ? "balloon-breath" : "timer",
    materials: [a.materials],
    steps: a.steps,
    say: a.say,
    ageTip: a.ageTip,
    stopIf: a.stopIf,
  };
}

export const planGame = (id: string, age: AgeGroup = "early"): MovementGame =>
  MOVEMENT_GAMES.find((g) => g.id === (fitsAge(id, age) ? id : "delivery"))!;

export const weekStorageKey = (id: WeekPlan["id"]) => `homepath.week.${id}.v1`;
