export const PILLARS = [
  { id: "self-sufficiency", label: "Self-Sufficiency" },
  { id: "self-care", label: "Self-Care" },
  { id: "faith", label: "Faith & Gratitude" },
  { id: "practical", label: "Practical Skills" },
  { id: "mind", label: "Mind & Learning" },
  { id: "society", label: "Kindness & Society" },
] as const;

export type PillarId = (typeof PILLARS)[number]["id"];
export const pillarLabel = (id: PillarId) => PILLARS.find((p) => p.id === id)?.label ?? id;

export const FEELINGS = ["Proud", "Calm", "Grateful", "Helpful", "Curious"] as const;
export type Feeling = (typeof FEELINGS)[number];

export const TWEAKS = [
  "Start 2 minutes earlier",
  "Ask for help sooner",
  "Get my things ready first",
  "Go more slowly",
  "Keep it the same",
] as const;

export type KidId = "kid1" | "kid2";
export type Level = "starter" | "independent";

export interface Kid {
  name: string;
  level: Level;
}
export type Kids = Record<KidId, Kid>;

export interface Task {
  id: string;
  title: string;
  pillar: PillarId;
  minutes: number;
  why: string;
  causeEffect: { ifIDo: string; then: string };
  pausePrompt: string;
  realWorldTransfer: string;
  ageStretch: { starter: string; independent: string };
  steps: string[];
  /** Shown at both levels, on the card and when reflecting. */
  safety?: string;
  talkQuestion: string;
  /** A path on this site, or an "idb:" reference to a photo saved on this device. */
  image: string;
  /** Existing 3D picture card shown while the task photo is missing. */
  standIn?: string;
  custom?: boolean;
}

/** A saved reflection keeps its own copy of the task wording, so history survives task changes. */
export interface JournalEntry {
  id: string;
  kid: KidId;
  taskId: string;
  title: string;
  pillar: PillarId;
  image: string;
  standIn?: string;
  /** ISO time of saving. */
  at: string;
  feeling: Feeling;
  stem: string;
  /** May be empty when the answer was spoken. */
  note: string;
  /** A recorded answer: an "idb:" reference, or inline audio. */
  voice?: string;
  tweak?: string;
  question: string;
  level: Level;
}

/** When each child's daily ticks were last reset (ISO time). History is never touched. */
export type Resets = Partial<Record<KidId, string>>;
