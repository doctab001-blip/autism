/**
 * Picture cards for the child board. To add one (for example an open-licensed Mulberry SVG):
 * put the file in public/symbols/, add a line here, and rebuild (the file is then saved for offline use).
 * Keep ids stable: saved boards refer to them. Record the licence in `credit` when one requires it.
 */
export interface SymbolCard {
  id: string;
  label: string;
  src: string;
  credit?: string;
}

const card = (id: string, label: string): SymbolCard => ({ id, label, src: `/symbols/${id}.webp` });

export const SYMBOLS: SymbolCard[] = [
  card("brush-teeth", "Brush teeth"),
  card("toilet", "Toilet"),
  card("snack-water", "Snack"),
  card("sleep", "Sleep"),
  card("school", "School"),
  card("play", "Play"),
  card("quiet-time", "Quiet time"),
  card("visual-timer", "Timer"),
  card("happy", "Happy"),
];

export const symbolSrc = (id: string | undefined): string | undefined => SYMBOLS.find((s) => s.id === id)?.src;

/** Card used by default when a suggested task or reward has this exact name. */
export const symbolIdForLabel = (label: string): string | undefined =>
  SYMBOLS.find((s) => s.label.toLowerCase() === label.toLowerCase())?.id;
