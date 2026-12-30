import { fitsAge } from "@/data/ageFit";
import type { AgeGroup } from "@/data/clinicalMatrix";
import type { IconName } from "@/components/Icon3D";
import type { ConcernId } from "@/data/intake";

/**
 * Short movement games that close the daily session. Original wording.
 * They are for fun, movement and connection, not a treatment, so no evidence
 * claim is attached. No balloons, small parts or jumping from furniture.
 */
export interface MovementGame {
  id: string;
  title: string;
  icon: IconName;
  /** Priorities from setup that this game suits best. */
  focus: ConcernId[];
  materials: string;
  steps: string[];
  ageTip: Record<AgeGroup, string>;
}

export const GAME_MINUTES = 3;

export const MOVEMENT_GAMES: MovementGame[] = [
  {
    id: "stopGo",
    title: "Go and freeze",
    icon: "timer",
    focus: ["safety", "transitions"],
    materials: "A clear space. A green card and a red card if pictures help.",
    steps: [
      "Show “go” and walk or dance together.",
      "Show “stop” and freeze, both of you. Hold it for a moment.",
      "Let your child be the one who says or shows “go” and “stop”.",
    ],
    ageTip: {
      early: "Keep each “go” very short and celebrate any pause.",
      school: "Add a new way to move each round: tiptoe, march, slow motion.",
      teen: "Use it as a walking challenge with their own music.",
    },
  },
  {
    id: "copyMe",
    title: "Copy me, copy you",
    icon: "follow-lead",
    focus: ["social-play", "communication"],
    materials: "Just the two of you.",
    steps: [
      "Copy one thing your child is already doing.",
      "Wait. When they look or move again, copy that too.",
      "Try one easy move of your own, such as arms up, and wait to see if they copy.",
    ],
    ageTip: {
      early: "Add a sound to each move.",
      school: "Take turns being the leader.",
      teen: "Copy dance moves or sports moves they choose.",
    },
  },
  {
    id: "delivery",
    title: "Delivery job",
    icon: "heavy-work",
    focus: ["sensory", "mealtime", "toileting"],
    materials: "A basket or bag with soft toys, towels or a few books. Keep it light.",
    steps: [
      "Show the “pick-up” spot and the “drop-off” spot.",
      "Carry or push the load there together.",
      "Unload one thing at a time, then go back for more if your child wants to.",
    ],
    ageTip: {
      early: "Deliver toys to a teddy or a family member.",
      school: "Let them choose the load and the route.",
      teen: "Make it a real job, such as taking in shopping.",
    },
  },
  {
    id: "rollBack",
    title: "Roll it back",
    icon: "choose-two",
    focus: ["communication", "social-play"],
    materials: "A soft ball or rolled-up socks.",
    steps: [
      "Sit facing each other, a short way apart.",
      "Say your child’s name or show the ball, then roll it.",
      "Wait for any signal (a look, hands out, a word, a card) before the next roll.",
    ],
    ageTip: {
      early: "Sit very close so every roll arrives.",
      school: "Name one favourite thing on each turn.",
      teen: "Swap to a gentle throw and catch, side by side.",
    },
  },
  {
    id: "slowStretch",
    title: "Slow stretches",
    icon: "balloon-breath",
    focus: ["sleep", "transitions", "sensory"],
    materials: "A mat or rug.",
    steps: [
      "Reach up tall, then curl up small. Move slowly.",
      "Stretch side to side, like a tree in a light wind.",
      "Finish lying or sitting quietly for a few breaths.",
    ],
    ageTip: {
      early: "Name each shape after an animal they like.",
      school: "Let them pick the order of three stretches.",
      teen: "Offer it as a wind-down they can do on their own.",
    },
  },
];

/** Suits the parent's priorities first, and changes from day to day. */
export function gameForDay(day: number, concerns: ConcernId[] = [], age: AgeGroup = "early"): MovementGame {
  const games = MOVEMENT_GAMES.filter((g) => fitsAge(g.id, age));
  const matched = games.filter((g) => g.focus.some((f) => concerns.includes(f)));
  const rest = games.filter((g) => !matched.includes(g));
  // Two matched days out of three, so there is still variety.
  const pool = matched.length && (day % 3 !== 0 || !rest.length) ? matched : rest;
  return pool[(day - 1) % pool.length];
}
