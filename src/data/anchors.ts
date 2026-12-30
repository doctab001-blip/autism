/**
 * The child’s view of each activity: a two or three word label beside its picture.
 * Interface wording only. It does not replace or change the written steps.
 */
export const CHILD_ANCHOR: Record<string, string> = {
  // Daily practices
  morningPicture: "My morning",
  firstThen: "First, then",
  followLead: "Play together",
  feelingFaces: "Feeling faces",
  heavyWork: "Push and carry",
  calmCorner: "Quiet corner",
  balloonBreath: "Slow breaths",
  chooseTwo: "You choose",
  askWithCard: "Ask with card",
  waitAndSay: "Wait, then ask",
  timerGame: "Watch the timer",
  warningJob: "Change is coming",
  // Movement games
  stopGo: "Go and stop",
  copyMe: "Copy me",
  delivery: "Carry it over",
  rollBack: "Roll the ball",
  slowStretch: "Slow stretch",
  // Right now
  "quiet-hands": "Warm hands",
  "wall-push": "Push the wall",
  "tummy-teddy": "Teddy ride",
  "trace-hand": "Trace my hand",
  shelter: "Quiet house",
  "animal-walks": "Animal walks",
  "shake-out": "Shake and freeze",
  "reach-jump": "Reach and hop",
  "kitchen-helper": "Strong helper",
  "colour-hunt": "Find a colour",
  "shoulder-taps": "Tap, tap",
  tightrope: "Walk the line",
  "treasure-bag": "Feel and find",
  "slow-mo": "Go slow",
  "sort-it": "Sort it",
  "say-goodbye": "Bye, screen",
  "next-picture": "What comes next",
  "window-look": "Look far",
  "carry-mission": "Carry it over",
  "draw-it": "Draw it",
  starfish: "Sleepy starfish",
  "goodnight-round": "Say goodnight",
  "day-pictures": "Today, tomorrow",
  "hand-squeeze": "Hand squeeze",
  "dim-down": "Lights down",
  "i-spy": "I spy",
  "finger-people": "Finger friends",
  "five-things": "Look and listen",
  "thumb-press": "Press and rest",
  "story-chain": "Tell a story",
};

/** Older wording for teenagers, where the label above sounds young. */
const TEEN_ANCHOR: Record<string, string> = {
  morningPicture: "Morning plan",
  feelingFaces: "Feelings check",
};

export const childAnchor = (id: string, age: string): string | undefined =>
  (age === "teen" ? TEEN_ANCHOR[id] : undefined) ?? CHILD_ANCHOR[id];

export interface FirstThenPair {
  first: { label: string; symbol: string };
  then: { label: string; symbol: string };
}

/** Activities that are themselves a “first this, then that” change. */
export const ACTIVITY_FIRST_THEN: Record<string, FirstThenPair> = {
  "next-picture": { first: { label: "Screen off", symbol: "screen-time" }, then: { label: "Snack", symbol: "snack-water" } },
};
