/**
 * What a teenager should not be shown. A design choice about tone and pictures,
 * not a clinical rule. No imports, so the tests can load it in Node.
 */

/** Activities whose title and framing are for younger children. */
const NOT_FOR_TEENS = new Set([
  "stopGo",
  "tummy-teddy",
  "finger-people",
  "animal-walks",
  "shelter",
  "starfish",
  "goodnight-round",
]);

export const fitsAge = (id: string, age: string) => age !== "teen" || !NOT_FOR_TEENS.has(id);

/** Picture cards drawn with a toddler or young child, or young children’s toys. */
const YOUNG_CARDS = new Set(
  (
    "all-done angry bath-shower brush-teeth bubbles car-ride clean-up deep-breathing doctor-visit family-movie " +
    "happy help help-cook hold-hands homework hug-comfort listen music-sing pack-bag play-dough play-toys put-on-shoes quiet-break " +
    "rest-beanbag sad scared sensory-play share-play swing-outdoor tickles tired"
  ).split(" "),
);

/** The card to draw for this age. Teens get words or an emoji instead of a young child’s picture. */
export const cardFor = (symbol: string | undefined, age: string) =>
  symbol && age === "teen" && YOUNG_CARDS.has(symbol) ? undefined : symbol;

/** The example videos all show a young child. */
export const showsVideo = (age: string) => age !== "teen";
