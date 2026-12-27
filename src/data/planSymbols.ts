/**
 * Routine symbols for the daily plan. Each one reuses a 3D picture card from
 * public/symbols/. They are not taken from any existing AAC symbol set.
 */

export interface RoutineSymbol {
  id: string;
  label: string;
  src: string;
  /** Words in a step title or detail that suggest this symbol. */
  match: RegExp;
}

const s = (id: string, label: string, card: string, match: RegExp): RoutineSymbol => ({
  id,
  label,
  src: `/symbols/${card}.webp`,
  match,
});

/** Order matters: the first match wins, so put the more specific words first. */
export const SYMBOLS: RoutineSymbol[] = [
  s("brush-teeth", "Brush teeth", "brush-teeth", /brush(ing)? (your |their )?teeth|teeth|toothbrush/i),
  s("wash-hands", "Wash hands", "wash-hands", /wash|hands|bath|shower/i),
  s("toilet", "Toilet", "toilet", /toilet|potty|nappy|diaper|toileting/i),
  s("sleep", "Sleep", "sleep", /sleep|bed(time)?|night|wind[- ]?down|wake/i),
  s("school", "School", "school", /school|homework|class|bag|study/i),
  s("timer", "Visual timer", "visual-timer", /timer|countdown|wait|transition|heads-up|first[–-]then/i),
  s("headphones", "Quiet and headphones", "quiet-break", /headphone|ear defender|noise|loud/i),
  s("break", "Break", "quiet-break", /break|calm|quiet|rest|recharge|regulat|squeeze|breathe/i),
  s("snack-water", "Snack and water", "snack-water", /snack|water|drink/i),
  s("eat", "Meal", "mealtime", /breakfast|lunch|dinner|meal|eat|food|table/i),
  s("get-dressed", "Get dressed", "getting-dressed", /dress|clothes|shirt|trousers|pants|socks|laundry/i),
  s("shoes", "Shoes and going out", "put-on-shoes", /shoes|outing|outside|park|leave|walk|community|go out/i),
  s("play", "Play", "play-toys", /play|game|toy|swing|music|song|social|friend|build/i),
  s("help", "Help", "help", /help|ask|request|communicat|speech|aac|talk|sign/i),
  s("more", "More", "more", /\bmore\b/i),
  s("happy", "Happy", "happy", /happy|praise|reward|celebrate|enjoy/i),
];

export const SYMBOL_BY_ID: Record<string, RoutineSymbol> = Object.fromEntries(SYMBOLS.map((x) => [x.id, x]));

/** Best symbol for a piece of text, or the "happy" symbol if nothing fits. */
export function symbolFor(...texts: string[]): RoutineSymbol {
  const text = texts.join(" ");
  return SYMBOLS.find((x) => x.match.test(text)) ?? SYMBOL_BY_ID.happy;
}
