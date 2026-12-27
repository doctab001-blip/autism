/**
 * Picture cards used across the app. To add one: put the file in public/symbols/, add a line here,
 * and rebuild (the file is then saved for offline use).
 * Keep ids stable: saved boards refer to them. If one must be renamed, add it to RENAMED.
 */
export const SYMBOL_CATEGORIES = [
  { id: "daily-routine", label: "Daily routine" },
  { id: "communication", label: "Communication" },
  { id: "emotions", label: "Feelings" },
  { id: "sensory", label: "Sensory & calm" },
  { id: "safety", label: "Safety" },
  { id: "social", label: "Social" },
  { id: "community", label: "Out & about" },
  { id: "leisure", label: "Leisure" },
] as const;

export type SymbolCategory = (typeof SYMBOL_CATEGORIES)[number]["id"];

export interface SymbolCard {
  id: string;
  label: string;
  src: string;
  category: SymbolCategory;
  alt: string;
  /** Read aloud by the device when there is no recorded voice. */
  speechText: string;
}

const card = (id: string, label: string, category: SymbolCategory, speechText: string, alt: string): SymbolCard => ({
  id,
  label,
  category,
  speechText,
  alt,
  src: `/symbols/${id}.webp`,
});

export const SYMBOLS: SymbolCard[] = [
  card("brush-teeth", "Brush Teeth", "daily-routine", "Time to brush my teeth", "A child brushing smiling teeth"),
  card("wash-hands", "Wash Hands", "daily-routine", "Time to wash my hands", "Two hands washing with soap bubbles under a tap"),
  card("toilet", "Toilet", "daily-routine", "I need the toilet", "A clean toilet"),
  card("bath-shower", "Bath", "daily-routine", "It is bath time", "A child enjoying a bubble bath with a rubber duck"),
  card("getting-dressed", "Get Dressed", "daily-routine", "Time to get dressed", "A T-shirt, trousers and trainers"),
  card("put-on-shoes", "Put On Shoes", "daily-routine", "Time to put on shoes", "A child putting on shoes by the door"),
  card("pack-bag", "Pack Bag", "daily-routine", "Time to pack my bag", "A child packing a lunch box into a backpack"),
  card("mealtime", "Mealtime", "daily-routine", "It is time to eat", "A plate of food with fork, spoon, napkin and water"),
  card("snack-water", "Snack", "daily-routine", "Snack and water please", "Sliced apples and a glass of water"),
  card("clean-up", "Clean Up", "daily-routine", "Time to clean up", "A child putting toys away in a box"),
  card("sleep", "Sleep", "daily-routine", "Time to sleep", "A cosy bed with a crescent moon"),
  card("visual-timer", "Timer", "daily-routine", "Let us watch the timer", "A round countdown timer"),
  card("transition-wait", "Wait", "daily-routine", "First we wait, then we change", "An hourglass with a forward arrow"),

  card("help", "Help", "communication", "I need help please", "A child reaching for a grown-up’s hand"),
  card("more", "More", "communication", "I want more please", "Two hands making the sign for more"),
  card("yes", "Yes", "communication", "Yes please", "A thumbs up and an open hand with a star"),
  card("no", "No", "communication", "No thank you", "A raised hand beside a no symbol"),
  card("all-done", "All Done", "communication", "I am all done", "A child with raised hands beside a finished puzzle"),
  card("water-drink", "Drink", "communication", "I want a drink of water", "A hand holding a glass of water with a straw"),
  card("listen", "Listen", "communication", "I am listening", "A child cupping one ear to listen"),

  card("happy", "Happy", "emotions", "I feel happy", "A smiling child"),
  card("sad", "Sad", "emotions", "I feel sad", "A sad child with a tear"),
  card("angry", "Angry", "emotions", "I feel angry", "An angry child with folded arms"),
  card("scared", "Scared", "emotions", "I feel scared", "A worried child hugging a teddy bear"),
  card("tired", "Tired", "emotions", "I feel tired", "A tired child yawning"),

  card("quiet-break", "Quiet Break", "sensory", "I need a quiet break", "A child resting with headphones on"),
  card("rest-beanbag", "Rest", "sensory", "I want to rest", "A child resting in a beanbag with a blanket"),
  card("sensory-play", "Sensory Play", "sensory", "I want my fidget toy", "A child with headphones and a fidget toy"),
  card("deep-breathing", "Breathe", "sensory", "Let us take a slow breath", "A child blowing gently on a pinwheel"),
  card("hug-comfort", "Hug", "sensory", "I would like a hug", "A parent and child sharing a warm hug"),

  card("stop-safety", "Stop", "safety", "Stop and stay safe", "A stop hand inside a safety shield"),
  card("hold-hands", "Hold Hands", "safety", "Hold my hand please", "A grown-up and child holding hands"),

  card("share-play", "Share", "social", "Let us play together", "Two children sharing a toy car"),

  card("school", "School", "community", "Time for school", "A school building with a backpack"),
  card("car-ride", "Car Ride", "community", "We are going in the car", "A child waving from a car"),
  card("doctor-visit", "Doctor", "community", "We are going to see the doctor", "A friendly doctor checking a child"),
  card("swing-outdoor", "Swing", "community", "I want to go on the swing", "A child playing on an outdoor swing"),

  card("play-toys", "Play", "leisure", "I want to play", "Stacking blocks and a ball"),
  card("reading", "Read", "leisure", "Let us read a book", "An open storybook beside a cushion"),
  card("music-sing", "Music", "leisure", "I want music please", "A child singing with headphones on"),
  card("drawing-art", "Drawing", "leisure", "I want to draw", "Crayons and a sketchbook with a sun drawing"),
  card("screen-time", "Tablet", "leisure", "Can I have the tablet?", "A tablet showing a star"),
  card("play-dough", "Play Dough", "leisure", "I want to play with play dough", "A child rolling play dough at a table"),
  card("homework", "Homework", "daily-routine", "Time to do my homework", "A child writing at a desk"),
  card("bubbles", "Bubbles", "leisure", "I want bubbles please", "A child blowing soap bubbles"),
  card("tickles", "Tickles", "social", "I want tickles please", "A grown-up gently tickling a laughing child"),
  card("family-movie", "Movie", "leisure", "Let us watch a film", "A parent and child watching a film with popcorn"),
  card("laundry", "Laundry", "daily-routine", "Time to fold the laundry", "A teenager folding clothes from a basket"),
  card("help-cook", "Cooking", "daily-routine", "I will help to cook", "A teenager stirring a pot beside a parent"),
  card("take-walk", "Walk", "community", "We are going for a walk", "A teenager walking along a path with trees"),
  card("video-game", "Gaming", "leisure", "Can I play my game?", "A teenager holding a game controller"),
];

/** Ids used by earlier versions, so saved boards keep their pictures. */
const RENAMED: Record<string, string> = { "quiet-time": "quiet-break", play: "play-toys" };

const byId = new Map(SYMBOLS.map((s) => [s.id, s]));

export const symbolById = (id: string | undefined): SymbolCard | undefined =>
  id ? byId.get(Object.hasOwn(RENAMED, id) ? RENAMED[id] : id) : undefined;

export const symbolSrc = (id: string | undefined): string | undefined => symbolById(id)?.src;

/** Other names the suggested tasks and rewards use for a card. */
const ALSO_CALLED: Record<string, string> = {
  "shoes on": "put-on-shoes",
  "tidy toys": "clean-up",
  "tidy room": "clean-up",
  "eat lunch": "mealtime",
  shower: "bath-shower",
  song: "music-sing",
  "favourite drink": "water-drink",
  "tablet 10 min": "screen-time",
  "park time": "swing-outdoor",
  "quiet time": "quiet-break",
  "family movie": "family-movie",
  "help cook": "help-cook",
  "take a walk": "take-walk",
  "gaming 20 min": "video-game",
  "set table": "mealtime",
  lego: "play-toys",
  "outing of choice": "car-ride",
};

/** Card used by default when a suggested task or reward has this name. */
export const symbolIdForLabel = (label: string): string | undefined => {
  const name = label.trim().toLowerCase();
  return SYMBOLS.find((s) => s.label.toLowerCase() === name)?.id ?? ALSO_CALLED[name];
};

/** What to say for a named item: the card's phrase, unless a grown-up gave the item its own name. */
export const spokenText = (label: string, symbolId?: string): string => {
  const symbol = symbolById(symbolId);
  return symbol && symbolIdForLabel(label) === symbol.id ? symbol.speechText : label;
};
