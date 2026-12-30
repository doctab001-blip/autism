import type { AgeGroup } from "@/data/clinicalMatrix";
import type { IconName } from "@/components/Icon3D";
import type { ProtocolKey } from "@/data/pathEvidence";

/**
 * Goal paths: short daily practices grouped into a 4-week plan.
 * All wording is original to NextStep. Each practice points at an evidence-labelled
 * protocol (see evidence.ts) so the badge and child-voice line stay consistent.
 * Educational content only; review with your child's clinical team.
 */

export interface Practice {
  id: string;
  title: string;
  minutes: number;
  /** Plain-language skill tag shown on the card. */
  skill: string;
  protocol: ProtocolKey;
  /** 3D icon file name in public/icons (without extension). */
  icon: IconName;
  materials: string[];
  steps: string[];
  /** Steps kept in the short version, counted from 0: a start, the action and an ending. */
  shortSteps?: number[];
  /** A short line the parent can say (activities used in weekly plans). */
  say?: string;
  /** One extra line by age group. */
  ageTip: Record<AgeGroup, string>;
  /** Signs that mean stop for today. */
  stopIf: string;
}

export const PRACTICES: Record<string, Practice> = {
  morningPicture: {
    id: "morningPicture",
    title: "Picture the morning",
    minutes: 6,
    skill: "Knowing what comes next",
    protocol: "visualSchedule",
    icon: "morning-picture",
    materials: ["3–5 picture cards or quick drawings", "Tape or a strip of card", "A small “done” box"],
    steps: [
      "Pick three or four things that happen every morning (for example wake up, wash, dress, breakfast).",
      "Lay the pictures in order, left to right or top to bottom.",
      "Look at the first picture together and do it. Then let your child move that card into the “done” box.",
      "Keep going one card at a time. Stay close and keep your voice calm.",
      "When the last card is done, say what you saw them do, not how good they were.",
    ],
    shortSteps: [0, 2, 4],
    ageTip: {
      early: "Use real photos of your own things (their cup, their shoes). Two or three cards is plenty.",
      school: "Let your child draw or choose the pictures and decide the order where it is safe to.",
      teen: "Offer a written or phone checklist instead of pictures, and let them own it.",
    },
    stopIf: "Your child pushes the cards away or becomes upset. Remove a card or try again tomorrow.",
  },
  firstThen: {
    id: "firstThen",
    title: "First this, then that",
    minutes: 5,
    skill: "Getting through a small task",
    protocol: "visualSchedule",
    icon: "first-then",
    materials: ["Two cards or a folded paper", "A small thing your child enjoys"],
    steps: [
      "Put a picture of one easy task under “First” and a picture of something your child likes under “Then”.",
      "Point to “First”, say it once in few words (“First shoes”), and wait.",
      "Help only as much as needed. Celebrate the first step towards the task.",
      "Move to “Then” straight away and let them have it fully.",
      "Keep the first task very small at the start. Make it a little longer over the week.",
    ],
    shortSteps: [0, 1, 3],
    ageTip: {
      early: "Keep “First” to one quick action, such as putting a block in a box.",
      school: "Let your child pick what goes under “Then” from two choices.",
      teen: "Write it as an agreement (“After homework, 30 min games”) and keep your side of it.",
    },
    stopIf: "Your child is very upset. Make the first task smaller, or give “Then” and try later.",
  },
  followLead: {
    id: "followLead",
    title: "Follow my lead",
    minutes: 8,
    skill: "Playing and connecting together",
    protocol: "jointAttention",
    icon: "follow-lead",
    materials: ["A few toys or objects your child already likes", "A clear, quiet space"],
    steps: [
      "Sit at your child’s level, face to face if they are comfortable with that.",
      "Watch what they choose. Do not change it. Copy what they do with a second toy or your hands.",
      "Add one small twist, such as a pause or a silly sound, then wait and watch.",
      "If they respond in any way (look, sound, move), respond back with delight.",
      "Finish with a calm sign that play is over, for example a goodbye wave to the toys.",
    ],
    shortSteps: [0, 1, 3],
    ageTip: {
      early: "Use short words and lots of facial expression. Pausing is a powerful move.",
      school: "Join their favourite topic or game. Ask little, comment more.",
      teen: "Share the interest side by side (music, a game, a show) without pushing for conversation.",
    },
    stopIf: "Your child turns away, leaves or goes quiet. That is a break signal: pause and rejoin later.",
  },
  feelingFaces: {
    id: "feelingFaces",
    title: "Feelings faces",
    minutes: 6,
    skill: "Noticing and naming feelings",
    protocol: "play",
    icon: "feeling-faces",
    materials: ["4 simple faces (happy, sad, mad, calm) on cards", "A mirror (optional)"],
    steps: [
      "Show two faces first. Say the feeling and make the face yourself.",
      "Point out a real moment (“You smiled when the bubbles came”). Match it to a card.",
      "Let your child point, copy, or hand you a card. Any response counts.",
      "Name your own feeling once during the day with a card (“I feel tired”).",
      "Add one new face a few days later, not all at once.",
    ],
    shortSteps: [0, 1, 2],
    ageTip: {
      early: "Two faces are enough. Use a mirror and exaggerate.",
      school: "Try a 1–5 scale of “how big” the feeling is, shown with a drawing of a thermometer.",
      teen: "Offer a private way to share (a note, an emoji, a number) and never insist on talking.",
    },
    stopIf: "Your child covers the cards or shows strong distress. Put them away and do something calming.",
  },
  heavyWork: {
    id: "heavyWork",
    title: "Push, pull and carry",
    minutes: 7,
    skill: "Calming the body",
    protocol: "heavyWork",
    icon: "heavy-work",
    materials: ["Cushions or a laundry basket", "A light bag with a few books", "A wall or strong table"],
    steps: [
      "Offer a short menu of two or three activities and let your child choose.",
      "Do wall push-ups, carry the basket across the room, or push a cushion along the floor.",
      "Do it with them. Keep movements slow and steady, with breaks.",
      "Check in with a face card or a thumb: more, same or stop.",
      "Finish with a quiet minute and a drink of water.",
    ],
    shortSteps: [0, 2, 3],
    ageTip: {
      early: "Make it a game, such as “moving day” with soft toys in a basket.",
      school: "Use a timer and let your child pick the song.",
      teen: "Offer a walk with a backpack, stretching, or resistance bands if they like them.",
    },
    stopIf: "Your child complains, seems more upset or tired, or pulls away. Stop at once.",
  },
  calmCorner: {
    id: "calmCorner",
    title: "Make a calm corner",
    minutes: 8,
    skill: "Having a safe place to settle",
    protocol: "sensoryDiet",
    icon: "calm-corner",
    materials: ["A cushion or beanbag", "A soft blanket", "2–3 items your child likes (not screens)"],
    steps: [
      "Choose a quiet corner away from the busiest part of the room.",
      "Let your child help pick what goes in it. Offer, do not insist.",
      "Show them it is a place to rest, not a time-out or a punishment.",
      "Spend a minute there together while calm so it feels safe.",
      "Remind them it is there when they want it. Do not send them there when upset.",
    ],
    shortSteps: [2, 3, 4],
    ageTip: {
      early: "Keep it small and cosy, with a visible picture of the corner on the schedule.",
      school: "Add a “calm kit” (headphones, fidget, drawing) that they choose.",
      teen: "A bedroom space with their own music or lighting often works best. Respect their privacy.",
    },
    stopIf: "Your child avoids it or links it to being sent away. Change the space or drop it.",
  },
  balloonBreath: {
    id: "balloonBreath",
    title: "Balloon breathing",
    minutes: 4,
    skill: "Slowing down together",
    protocol: "play",
    icon: "balloon-breath",
    materials: ["A pinwheel, bubbles or a drawn balloon"],
    steps: [
      "Practise when your child is already calm, never in the middle of upset.",
      "Show a slow breath in through the nose, out like blowing a pinwheel or bubble.",
      "Do three breaths together. Let them watch the bubbles or pinwheel.",
      "Stop while it is still fun. Keep it short.",
      "Use the same signal later (show the pinwheel) as an invitation, not an order.",
    ],
    shortSteps: [0, 2, 3],
    ageTip: {
      early: "Bubbles work well. Watching them is calming too.",
      school: "Trace a shape with a finger while breathing, up on the in-breath, down on the out-breath.",
      teen: "Offer it as one option among several and let them choose how to use it.",
    },
    stopIf: "Your child resists, feels dizzy or becomes more upset. Skip it and try something else.",
  },
  chooseTwo: {
    id: "chooseTwo",
    title: "Choose one of two",
    minutes: 5,
    skill: "Telling us what they want",
    protocol: "temptations",
    icon: "choose-two",
    materials: ["Two things your child likes (snack, toy, activity)"],
    steps: [
      "Hold two options where your child can see them, at their eye level.",
      "Say the names clearly, one word each. Wait quietly for up to ten seconds.",
      "Accept any clear choice: pointing, looking, reaching, a word, a card.",
      "Say the word back (“Bubbles!”) and give it straight away.",
      "Repeat a few times in the day with real choices.",
    ],
    shortSteps: [0, 2, 3],
    ageTip: {
      early: "Use real objects. Keep options to two.",
      school: "Add picture choices and let them choose where to play next.",
      teen: "Offer real choices about their day (what to eat, when to start) and respect them.",
    },
    stopIf: "Your child gets frustrated while waiting. Give an item right away and model the word.",
  },
  askWithCard: {
    id: "askWithCard",
    title: "Ask with a card",
    minutes: 6,
    skill: "Making a request",
    protocol: "aac",
    icon: "ask-card",
    materials: ["A picture card, symbol or device button for one favourite thing"],
    steps: [
      "Choose one thing your child really wants and make a picture card for it.",
      "Place the item in view but out of reach. Hold the card near your child’s hand.",
      "Help them hand over or touch the card, then give the item at once with a short word.",
      "Fade your help slowly over several days.",
      "Keep the card always available and always honour a request.",
    ],
    shortSteps: [0, 2, 4],
    ageTip: {
      early: "Start with one card. Real photos often work best.",
      school: "Add a second card and a “more” or “help” card.",
      teen: "Talk with a speech and language therapist about a device or app that suits them.",
    },
    stopIf: "Your child is upset or loses interest. Give the item, model the word, and stop.",
  },
  waitAndSay: {
    id: "waitAndSay",
    title: "Wait, then say it",
    minutes: 5,
    skill: "Sounds and words in play",
    protocol: "phrases",
    icon: "wait-say",
    materials: ["A bubble tub, wind-up toy or something that is fun to ask for"],
    steps: [
      "Start the game, then stop and look at your child with an expectant face.",
      "Wait five to ten seconds. Any sound, gesture or look is a good answer.",
      "Say the word for them (“Open!”) or a short phrase (“Open it”) and carry on at once.",
      "Add one word to whatever they give you (“bubbles” becomes “more bubbles”).",
      "Never ask them to “say it again”. Keep the game happy.",
    ],
    shortSteps: [0, 1, 2],
    ageTip: {
      early: "Use one-word models. Gestures and sounds count.",
      school: "Expand to two- or three-word phrases in play.",
      teen: "Give them room. Build on their words and respect their pace.",
    },
    stopIf: "Your child shows distress or goes quiet. Model it yourself and move on.",
  },
  timerGame: {
    id: "timerGame",
    title: "The timer game",
    minutes: 5,
    skill: "Getting ready for a change",
    protocol: "transitions",
    icon: "timer",
    materials: ["A sand timer, a visual timer or a phone countdown", "A picture of the next activity"],
    steps: [
      "Choose a change that is easy, such as moving from play to a snack.",
      "Show the timer and say once, “Timer, then snack.”",
      "Point to the picture of the next activity.",
      "When the timer ends, help your child begin the move and praise the first step.",
      "Try a different small change tomorrow.",
    ],
    shortSteps: [1, 2, 3],
    ageTip: {
      early: "Keep it to one to two minutes and pair it with a short song.",
      school: "Give a five-, two- and one-minute warning.",
      teen: "Agree reminders in advance (a text or phone alarm) and a short decompression after.",
    },
    stopIf: "Your child is very upset. Pause the timer, name the feeling, and give one more minute.",
  },
  warningJob: {
    id: "warningJob",
    title: "A warning and a job",
    minutes: 5,
    skill: "Moving on with a helper role",
    protocol: "transitions",
    icon: "warning-job",
    materials: ["A small job for their hands (carry a book, hold the door)"],
    steps: [
      "Give a gentle warning before the change (“Two more minutes, then shoes”).",
      "Offer a choice that does not change the plan (“Hop or walk to the door?”).",
      "Give a helper job so their hands and mind have something to do.",
      "After the move, name what went well (“You carried the bag all the way”).",
      "Do a quick check later: what helped, what to change.",
    ],
    shortSteps: [0, 2, 3],
    ageTip: {
      early: "Use a preview object (a shoe for “going out”).",
      school: "Let them be the timer keeper.",
      teen: "Offer control over the order of tasks or the route.",
    },
    stopIf: "Distress is rising. Stop the countdown, comfort first, and try a smaller step later.",
  },
};

export interface PathDay {
  /** 1–28 */
  day: number;
  /** Practice ids to do today. Review days have none. */
  core: string[];
  /** One optional extra. */
  optional?: string;
  review?: boolean;
}

export interface PathWeek {
  week: number;
  title: string;
  /** One-line focus shown on Today. */
  focus: string;
  milestone: string;
}

export interface GoalPath {
  id: string;
  title: string;
  summary: string;
  weeks: PathWeek[];
  days: PathDay[];
}

const d = (day: number, core: string[], optional?: string): PathDay => ({ day, core, optional });
const review = (day: number): PathDay => ({ day, core: [], review: true });

export const FEEL_STEADY: GoalPath = {
  id: "feel-steady",
  title: "Help my child feel steady",
  summary:
    "Four weeks of short practices that build predictability, calm bodies, simple ways to ask, and gentler changes. Go at your child’s pace. Missing a day is fine.",
  weeks: [
    {
      week: 1,
      title: "Know the day",
      focus: "Show your child what happens next, and play together without pressure.",
      milestone: "We followed a picture routine for one morning.",
    },
    {
      week: 2,
      title: "Calm bodies",
      focus: "Find the movement and quiet that help your child’s body settle.",
      milestone: "My child used a calming tool, with or without my help.",
    },
    {
      week: 3,
      title: "Show me, tell me",
      focus: "Make asking easy. Any gesture, card, sound or word counts.",
      milestone: "My child made a request in their own way.",
    },
    {
      week: 4,
      title: "Switch gently",
      focus: "Practise small changes with a warning, a choice and a job.",
      milestone: "We handled one change calmly with a warning and a choice.",
    },
  ],
  days: [
    d(1, ["morningPicture", "followLead"]),
    d(2, ["morningPicture", "feelingFaces"]),
    d(3, ["firstThen", "followLead"], "balloonBreath"),
    d(4, ["feelingFaces", "heavyWork"]),
    d(5, ["firstThen", "balloonBreath"], "followLead"),
    d(6, ["morningPicture", "feelingFaces"], "heavyWork"),
    review(7),
    d(8, ["calmCorner", "followLead"]),
    d(9, ["heavyWork", "feelingFaces"]),
    d(10, ["balloonBreath", "firstThen"], "calmCorner"),
    d(11, ["heavyWork", "calmCorner"]),
    d(12, ["feelingFaces", "balloonBreath"], "followLead"),
    d(13, ["calmCorner", "firstThen"], "heavyWork"),
    review(14),
    d(15, ["chooseTwo", "followLead"]),
    d(16, ["askWithCard", "chooseTwo"]),
    d(17, ["waitAndSay", "followLead"]),
    d(18, ["askWithCard", "feelingFaces"], "waitAndSay"),
    d(19, ["chooseTwo", "waitAndSay"]),
    d(20, ["askWithCard", "followLead"], "calmCorner"),
    review(21),
    d(22, ["timerGame", "firstThen"]),
    d(23, ["warningJob", "morningPicture"]),
    d(24, ["timerGame", "feelingFaces"], "balloonBreath"),
    d(25, ["warningJob", "chooseTwo"]),
    d(26, ["timerGame", "heavyWork"], "warningJob"),
    d(27, ["warningJob", "askWithCard"], "followLead"),
    review(28),
  ],
};

export const GOAL_PATHS: GoalPath[] = [FEEL_STEADY];

export function weekOf(day: number): number {
  return Math.min(4, Math.ceil(day / 7));
}
