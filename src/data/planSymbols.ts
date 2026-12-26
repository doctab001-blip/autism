/**
 * Registry of the flat-vector routine symbols in public/plan-symbols/.
 * All were drawn for Autism Plan from plain shapes. They are not taken from any
 * existing AAC symbol set. Add a file, add one line here.
 */

export interface RoutineSymbol {
  id: string;
  label: string;
  src: string;
  /** Words in a step title or detail that suggest this symbol. */
  match: RegExp;
}

const s = (id: string, label: string, match: RegExp): RoutineSymbol => ({
  id,
  label,
  src: `/plan-symbols/${id}.svg`,
  match,
});

/** Order matters: the first match wins, so put the more specific words first. */
export const SYMBOLS: RoutineSymbol[] = [
  s("brush-teeth", "Brush teeth", /brush(ing)? (your |their )?teeth|teeth|toothbrush/i),
  s("wash-hands", "Wash hands", /wash|hands|bath|shower/i),
  s("toilet", "Toilet", /toilet|potty|nappy|diaper|toileting/i),
  s("sleep", "Sleep", /sleep|bed(time)?|night|wind[- ]?down|wake/i),
  s("school", "School", /school|homework|class|bag|study/i),
  s("timer", "Visual timer", /timer|countdown|wait|transition|heads-up|first[–-]then/i),
  s("headphones", "Quiet and headphones", /headphone|ear defender|noise|loud/i),
  s("break", "Break", /break|calm|quiet|rest|recharge|regulat|squeeze|breathe/i),
  s("snack-water", "Snack and water", /snack|water|drink/i),
  s("eat", "Meal", /breakfast|lunch|dinner|meal|eat|food|table/i),
  s("get-dressed", "Get dressed", /dress|clothes|shirt|trousers|pants|socks|laundry/i),
  s("shoes", "Shoes and going out", /shoes|outing|outside|park|leave|walk|community|go out/i),
  s("play", "Play", /play|game|toy|swing|music|song|social|friend|build/i),
  s("help", "Help", /help|ask|request|communicat|speech|aac|talk|sign/i),
  s("more", "More", /\bmore\b/i),
  s("happy", "Happy", /happy|praise|reward|celebrate|enjoy/i),
];

export const SYMBOL_BY_ID: Record<string, RoutineSymbol> = Object.fromEntries(SYMBOLS.map((x) => [x.id, x]));

/** Best symbol for a piece of text, or the "happy" symbol if nothing fits. */
export function symbolFor(...texts: string[]): RoutineSymbol {
  const text = texts.join(" ");
  return SYMBOLS.find((x) => x.match.test(text)) ?? SYMBOL_BY_ID.happy;
}
