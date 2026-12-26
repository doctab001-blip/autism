/**
 * Autism Plan intake: original, parent-friendly questions. NOT a diagnostic tool.
 *
 * The questions are written for this app. They are organised under the two
 * DSM-5-TR autism domains (social communication and interaction; restricted,
 * repetitive behaviours and sensory differences) but are not taken from any
 * published screening or diagnostic instrument.
 *
 * The score bands below are rough, unvalidated bands chosen so the app can pick
 * the closest content profile. They approximate "how much support a parent
 * reports", nothing more.
 */

import { AGE_GROUPS, AGE_META, type AgeGroup, type Pillar, type SupportLevel } from "@/data/clinicalMatrix";

/** The same three groups the rest of the app uses (see AGE_GROUPS). */
export type AgeBand = AgeGroup;
export type CommStyle = "nonspeaking" | "emerging" | "phrases" | "conversational";
export type Domain = "social" | "behavior";
export type ConcernId =
  | "transitions"
  | "communication"
  | "sleep"
  | "mealtime"
  | "sensory"
  | "toileting"
  | "social-play"
  | "safety";

export const AGE_BANDS: { id: AgeBand; label: string; range: string }[] = AGE_GROUPS.map((id) => ({
  id,
  label: AGE_META[id].label,
  range: AGE_META[id].range,
}));

/** Answers saved by earlier versions used two younger groups; both are now "early". */
const OLD_BANDS: Record<string, AgeBand> = { toddler: "early", preschool: "early" };

export const toAgeBand = (value: unknown): AgeBand | undefined =>
  typeof value !== "string"
    ? undefined
    : Object.hasOwn(OLD_BANDS, value)
      ? OLD_BANDS[value]
      : AGE_GROUPS.find((a) => a === value);

export const COMM_STYLES: { id: CommStyle; label: string; hint: string }[] = [
  { id: "nonspeaking", label: "Non-speaking", hint: "Uses gestures, pictures, a device or leads you by the hand" },
  { id: "emerging", label: "Emerging words", hint: "A few words or word-like sounds" },
  { id: "phrases", label: "Short phrases", hint: "Joins words into short sentences" },
  { id: "conversational", label: "Conversational", hint: "Talks in sentences, may find back-and-forth hard" },
];

export interface IntakeQuestion {
  id: string;
  domain: Domain;
  text: string;
}

/** Each statement describes a difficulty. A higher answer means more support is needed. */
export const QUESTIONS: IntakeQuestion[] = [
  { id: "sc1", domain: "social", text: "Rarely starts contact on their own, such as showing you something, calling you, or inviting you to play." },
  { id: "sc2", domain: "social", text: "Back-and-forth exchanges stop quickly, in play, sounds or talking." },
  { id: "sc3", domain: "social", text: "Finds it hard to read or use gestures, facial expressions and tone of voice, such as pointing, nodding or smiling." },
  { id: "sc4", domain: "social", text: "Finds it hard to join other children or make friends, and plays alone or beside others rather than with them." },
  { id: "sc5", domain: "social", text: "Needs a lot of adult help to get their needs across, such as asking, refusing or choosing." },
  { id: "rb1", domain: "behavior", text: "Gets very upset by changes in plans, places or activities." },
  { id: "rb2", domain: "behavior", text: "Needs things done in the same order or the same way, and finds it hard to move on from a set routine." },
  { id: "rb3", domain: "behavior", text: "Repeated movements, sounds or play take up much of the day or are hard to interrupt." },
  { id: "rb4", domain: "behavior", text: "Strong reactions to sounds, lights, touch, textures or tastes, such as covering ears or refusing certain foods or clothes." },
  { id: "rb5", domain: "behavior", text: "Seeks sensory input intensely, or seems not to notice pain, heat or cold." },
];

export type Answer = 0 | 1 | 2 | 3 | "unsure";

export const ANSWER_OPTIONS: { value: Answer; label: string }[] = [
  { value: 0, label: "Not really" },
  { value: 1, label: "Sometimes" },
  { value: 2, label: "Often" },
  { value: 3, label: "Almost always" },
  { value: "unsure", label: "Not sure" },
];

export const CONCERNS: { id: ConcernId; label: string; hint: string; pillars: Pillar[] }[] = [
  { id: "transitions", label: "Meltdowns and transitions", hint: "Big feelings when plans or activities change", pillars: ["behavior", "sensory"] },
  { id: "communication", label: "Communication and requesting", hint: "Getting needs across, saying no, asking for a break", pillars: ["speech", "social"] },
  { id: "sleep", label: "Sleep", hint: "Settling, waking in the night, early waking", pillars: ["rest", "sensory"] },
  { id: "mealtime", label: "Mealtimes and picky eating", hint: "Narrow range of foods, difficult meals", pillars: ["adl", "sensory"] },
  { id: "sensory", label: "Sensory overload", hint: "Noise, crowds, touch, textures", pillars: ["sensory", "behavior"] },
  { id: "toileting", label: "Toileting", hint: "Learning toilet routines", pillars: ["adl"] },
  { id: "social-play", label: "Social play", hint: "Playing and connecting with others", pillars: ["social", "speech"] },
  { id: "safety", label: "Safety and running off", hint: "Wandering, dangers, road safety", pillars: ["behavior"] },
];

export const MAX_CONCERNS = 3;

export interface DomainResult {
  domain: Domain;
  /** Score scaled to 0–15 across answered questions; null if nothing was answered. */
  score: number | null;
  level: SupportLevel;
  answered: number;
  total: number;
}

export interface IntakeResult {
  social: DomainResult;
  behavior: DomainResult;
  overall: SupportLevel;
  /** True when too few questions were answered to trust the estimate. */
  lowConfidence: boolean;
}

export const DOMAIN_LABEL: Record<Domain, string> = {
  social: "Social communication and interaction",
  behavior: "Repetitive behaviours, routines and sensory needs",
};

export function levelFromScore(score: number): SupportLevel {
  if (score <= 5) return "level1";
  if (score <= 10) return "level2";
  return "level3";
}

function scoreDomain(domain: Domain, answers: Record<string, Answer>): DomainResult {
  const qs = QUESTIONS.filter((q) => q.domain === domain);
  const given = qs
    .map((q) => answers[q.id])
    .filter((a): a is 0 | 1 | 2 | 3 => typeof a === "number");
  if (given.length === 0) {
    return { domain, score: null, level: "level1", answered: 0, total: qs.length };
  }
  const raw = given.reduce<number>((sum, a) => sum + a, 0);
  const score = Math.round((raw / given.length) * qs.length);
  return { domain, score, level: levelFromScore(score), answered: given.length, total: qs.length };
}

const LEVEL_RANK: Record<SupportLevel, number> = { level1: 1, level2: 2, level3: 3 };

export function scoreIntake(answers: Record<string, Answer>): IntakeResult {
  const social = scoreDomain("social", answers);
  const behavior = scoreDomain("behavior", answers);
  const overall = LEVEL_RANK[social.level] >= LEVEL_RANK[behavior.level] ? social.level : behavior.level;
  const answeredTotal = social.answered + behavior.answered;
  return {
    social,
    behavior,
    overall,
    lowConfidence: answeredTotal < 7 || social.answered < 3 || behavior.answered < 3,
  };
}

export interface StoredIntake {
  nickname: string;
  band: AgeBand;
  comm: CommStyle;
  answers: Record<string, Answer>;
  concerns: ConcernId[];
  therapies: string;
  constraints: string;
  triggers: string;
  /** Level the app is using, set from the estimate and changeable by the parent. */
  level: SupportLevel;
  completedAt: string;
}

export function isStoredIntake(value: unknown): value is StoredIntake {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.nickname === "string" &&
    toAgeBand(v.band) !== undefined &&
    COMM_STYLES.some((c) => c.id === v.comm) &&
    typeof v.answers === "object" &&
    v.answers !== null &&
    Array.isArray(v.concerns) &&
    typeof v.therapies === "string" &&
    typeof v.constraints === "string" &&
    typeof v.triggers === "string" &&
    (v.level === "level1" || v.level === "level2" || v.level === "level3") &&
    typeof v.completedAt === "string"
  );
}

export const INTAKE_KEY = "homepath.intake.v1";

export const DISCLAIMER =
  "This is an approximate support-level guide based on what you have seen at home. It is not a medical diagnosis and it does not replace an assessment. Please talk to your child's doctor or a specialist for an accurate evaluation.";

export const BAND_NOTE =
  "The cut-offs behind this estimate are our own rough bands. They have not been validated, so treat the result as a starting point you can change at any time.";
