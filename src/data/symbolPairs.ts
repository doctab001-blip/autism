/**
 * Chooses the picture card that goes beside a step or goal in the plan. It only reads the clinical
 * text, never changes it. Rules run from most to least specific; no match means no picture.
 */
import type { Pillar } from "@/data/clinicalMatrix";

const RULES: [RegExp, string][] = [
  [/elope|running off|bolting|road safety|body safety|safe people|hold(ing)? hands/i, "hold-hands"],
  [/breath|blow the candle/i, "deep-breathing"],
  [/hand ?washing|washing hands|wash hands|rub (palms|hands)|soap/i, "wash-hands"],
  [/emotion|feelings?\b/i, "happy"],
  [/ear defenders|headphones|earbuds/i, "sensory-play"],
  [/flavou?r/i, "snack-water"],
  [/swing|climb|outdoor|heavy[- ]work/i, "swing-outdoor"],
  [/[“"]first\b/i, "transition-wait"],
  [/brush(ing)? (your |their )?teeth|toothbrush/i, "brush-teeth"],
  [/toilet/i, "toilet"],
  [/shower|\bbath\b/i, "bath-shower"],
  [/shoes/i, "put-on-shoes"],
  [/school bag|in (the )?bag|pack(ing)? (the |a )?(school )?bag/i, "pack-bag"],
  [/dress|trousers|t-shirt|pullover|laundry/i, "getting-dressed"],
  [/doctor|clinician|paediatrician|medical (review|cause)/i, "doctor-visit"],
  [/bedtime|\bsleep/i, "sleep"],
  [/homework|school|college|day programme/i, "school"],
  [/travel|\bcar\b|outing|community/i, "car-ride"],
  [/breakfast|lunch|dinner|meal|cook|sandwich|cereal|spoon|pasta/i, "mealtime"],
  [/snack|crunchy|chew/i, "snack-water"],
  [/tidy|clean[- ]?up/i, "clean-up"],
  [/\bbreak\b/i, "quiet-break"],
  [/deep[- ]pressure|hugs?\b|comfort/i, "hug-comfort"],
  [/calm|crash-pad|beanbag|quiet (space|retreat|time|rest)|decompress|wind-down|regulat/i, "rest-beanbag"],
  [/fidget|sensory|ear defenders|textures?|vibrat|play-dough/i, "sensory-play"],
  [/timer|countdown/i, "visual-timer"],
  [/transition|first[–-]then|\bwait/i, "transition-wait"],
  [/turn[- ]tak|take turns|turns\b|shar(e|ing)|peer|friend|play date/i, "share-play"],
  [/\bmore\b.*(juice|please)|“more”|request(s|ing)? “more/i, "more"],
  [/\bhelp\b/i, "help"],
  [/listen|follow .*instruction|follow .*direction/i, "listen"],
  [/\bsongs?\b|music|lullaby/i, "music-sing"],
  [/\bbooks?\b|\breading\b|\bstor(y|ies)\b|narrat|retell/i, "reading"],
  [/tablet|screen|video/i, "screen-time"],
  [/\bdraw(ing)?\b|colouring|crayon/i, "drawing-art"],
  [/play/i, "play-toys"],
];

/** Emergency and physical-safety instructions are for adults only, so they get no picture. */
const NO_PICTURE = /serious injury|emergency|restraint/i;

/** For routine blocks, which always get a picture. */
const BY_PILLAR: Record<Pillar, string> = {
  speech: "listen",
  behavior: "transition-wait",
  sensory: "sensory-play",
  adl: "getting-dressed",
  social: "share-play",
  rest: "rest-beanbag",
};

export const symbolForText = (text: string): string | undefined =>
  NO_PICTURE.test(text) ? undefined : RULES.find(([re]) => re.test(text))?.[1];

export const symbolForBlock = (title: string, pillar: Pillar): string => symbolForText(title) ?? BY_PILLAR[pillar];
