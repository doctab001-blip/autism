import type { AgeGroup } from "@/data/clinicalMatrix";

/**
 * Evidence labels and child-voice (assent) lines for the daily practices.
 * Educational content only. Sources (paraphrased): NCAEP 2020 evidence-based practices
 * report, NICE CG170, Project AIM meta-analysis, Lancet Commission 2022, Cochrane reviews.
 */

export type EvidenceLevel = "strong" | "moderate" | "emerging" | "avoid";

export const EVIDENCE_META: Record<
  EvidenceLevel,
  { label: string; short: string; description: string; classes: string }
> = {
  strong: {
    label: "Tier A: Strong support",
    short: "Tier A",
    description:
      "Listed as a focused evidence-based practice (NCAEP) or backed by randomised trials for the skill it teaches. Quality of trials still varies, and gains are largest on the skills directly taught.",
    classes: "border-sage-300 bg-sage-100 text-sage-800",
  },
  moderate: {
    label: "Tier B: Moderate evidence",
    short: "Tier B",
    description:
      "Some trials or reviews support it, but results are mixed, small, or short-term. Reasonable to use, with realistic expectations.",
    classes: "border-calm-200 bg-calm-100 text-calm-700",
  },
  emerging: {
    label: "Tier B: Comfort & participation",
    short: "Tier B",
    description:
      "Low risk and often helpful for comfort, regulation or participation, but evidence that it changes core autism features is limited or mixed. Use it as a comfort and regulation tool, not a treatment.",
    classes: "border-sand-200 bg-sand-100 text-ink",
  },
  avoid: {
    label: "Not recommended",
    short: "Not recommended",
    description:
      "Guidelines advise against offering it for autism because it does not work or can cause harm.",
    classes: "border-clay-100 bg-clay-50 text-clay-700",
  },
};

export type ProtocolKey =
  | "visualSchedule"
  | "jointAttention"
  | "play"
  | "heavyWork"
  | "sensoryDiet"
  | "temptations"
  | "aac"
  | "phrases"
  | "transitions";

export interface ProtocolMeta {
  evidence: EvidenceLevel;
  /** One plain-language line on why this level. */
  why: string;
  /** What to do if the child says no or shows distress during this activity. */
  assent: string;
}

export const PROTOCOL_META: Record<ProtocolKey, ProtocolMeta> = {
  transitions: {
    evidence: "strong",
    why: "Visual timers, warnings and prompting are antecedent-based supports with solid single-case evidence.",
    assent:
      "If a transition is met with distress, stop the countdown, name the feeling, offer a short ‘one more minute’ or a comfort item, then try again with a smaller step.",
  },
  jointAttention: {
    evidence: "strong",
    why: "Parent-mediated social-communication coaching (for example the PACT trial) showed lasting benefit for autism symptom severity in young children.",
    assent:
      "Follow your child’s lead. If they turn away, move away, or go quiet, they are telling you they need a break: pause, wait, and rejoin on their terms.",
  },
  temptations: {
    evidence: "strong",
    why: "Naturalistic intervention is on the NCAEP list and supported by trials and meta-analyses, but effects are largest on directly taught skills.",
    assent:
      "Waiting should feel playful, not like a test. If your child gets frustrated, give them what they want right away (with a model of the word) rather than withholding it.",
  },
  aac: {
    evidence: "strong",
    why: "AAC is an evidence-based practice on the NCAEP list, and it does not appear to hold back speech. Good-quality randomised trials are still few, so expect gains mainly in the communication you teach.",
    assent:
      "Never take the AAC system away as a consequence. If your child refuses a particular device or picture format, try another; their preference is data.",
  },
  phrases: {
    evidence: "moderate",
    why: "Modelling and expanding language within play is part of naturalistic intervention; benefits depend on the child and consistency.",
    assent:
      "Do not demand ‘say it again’. If your child shows distress or goes quiet, model the phrase yourself, accept any form of communication, and move on.",
  },
  play: {
    evidence: "emerging",
    why: "Play-based relationship approaches (such as Floortime) are widely used and low risk, but trial evidence for changing core features is limited.",
    assent:
      "Join, don’t interrupt. If your child walks away or signals ‘enough’, respect it, and let them restart the game when they are ready.",
  },
  heavyWork: {
    evidence: "emerging",
    why: "Heavy work is a comfort and regulation tool. Sensory-integration research is mixed (a UK trial found no difference from usual care on irritability), so it is not a treatment of core autism features.",
    assent:
      "Stop if your child pulls away, complains, or seems more upset or tired. Offer a different activity or a break. Never use heavy work as a punishment or with force.",
  },
  sensoryDiet: {
    evidence: "emerging",
    why: "A sensory diet is a comfort and regulation routine. It is not shown to treat core autism features.",
    assent:
      "Offer, don’t insist. If your child avoids an activity, drop it from the plan. Their reactions tell you what feels good and what does not.",
  },
  visualSchedule: {
    evidence: "strong",
    why: "First–Then boards and visual schedules are visual supports, an evidence-based practice.",
    assent:
      "If your child refuses the board or a task on it, offer a choice, shorten it, or swap the order. The board is a tool for them, not a demand list.",
  },
};

/** One extra line chosen by the child’s age group: how a child may say ‘no’. */
export const ASSENT_SIGNS: Record<AgeGroup, string> = {
  early:
    "At this age ‘no’ may look like turning away, pushing hands, dropping to the floor, crying, or going still. Treat all of these as real answers.",
  school:
    "‘No’ may be words, a ‘stop’ or ‘break’ card, pushing materials away, leaving the area, or rising distress. Teach and honour a clear stop signal.",
  teen:
    "‘No’ may be words, a card or app, leaving, shutting down, or irritability. Agree on a private stop signal and let them take part in choosing goals.",
};

export const ASSENT_GENERAL =
  "Practice stops when your child says no or shows distress. Dignity, trust and safety come before any skill.";

