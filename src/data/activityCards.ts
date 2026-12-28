/** Which picture card (src/data/symbols.ts) stands for each exercise, game and item. Decorative only. */
export const ACTIVITY_SYMBOL: Record<string, string> = {
  morningPicture: "getting-dressed",
  firstThen: "put-on-shoes",
  followLead: "play-toys",
  feelingFaces: "happy",
  heavyWork: "laundry",
  calmCorner: "quiet-break",
  balloonBreath: "deep-breathing",
  chooseTwo: "snack-water",
  askWithCard: "help",
  waitAndSay: "bubbles",
  timerGame: "visual-timer",
  warningJob: "transition-wait",
  stopGo: "stop-safety",
  copyMe: "play-toys",
  delivery: "clean-up",
  rollBack: "share-play",
  slowStretch: "quiet-break",
};

/** First match wins. Items with no close card get a plain box icon instead of a misleading picture. */
const MATERIAL_SYMBOL: [RegExp, string][] = [
  [/timer|countdown/i, "visual-timer"],
  [/bubble/i, "bubbles"],
  [/snack|drink|cup/i, "snack-water"],
  [/book/i, "reading"],
  [/cushion|beanbag|mat\b|rug|blanket/i, "rest-beanbag"],
  [/draw|paper|crayon/i, "drawing-art"],
  [/toy|ball|basket/i, "play-toys"],
  [/towel|laundry/i, "laundry"],
];

export const materialSymbol = (item: string) => MATERIAL_SYMBOL.find(([re]) => re.test(item))?.[1];
