"use client";

import { symbolById } from "@/data/symbols";
import { say } from "@/lib/media";
import { isMediaRef, readMedia } from "@/lib/mediaStore";

/** A voice the parent recorded for this card on the child board, if there is one. */
function recordedVoice(symbolId: string): string | undefined {
  try {
    const board = JSON.parse(window.localStorage.getItem("homepath.board.config.v1") ?? "null") as {
      tasks?: { symbol?: string; voice?: string }[];
      rewards?: { symbol?: string; voice?: string }[];
      bigReward?: { symbol?: string; voice?: string };
    } | null;
    const items = [...(board?.tasks ?? []), ...(board?.rewards ?? []), board?.bigReward];
    return items.find((i) => i?.voice && symbolById(i.symbol)?.id === symbolId)?.voice;
  } catch {
    return undefined;
  }
}

/** Plays the recorded voice for a card, otherwise reads its phrase aloud. */
export function sayCard(symbolId: string): void {
  const symbol = symbolById(symbolId);
  if (!symbol) return;
  const voice = recordedVoice(symbol.id);
  if (!voice) return say(symbol.speechText);
  if (!isMediaRef(voice)) return say(symbol.speechText, voice);
  void readMedia(voice).then((url) => say(symbol.speechText, url));
}

/** Small picture beside a line of the plan. Tap to hear it. */
export function CardThumb({ id, className = "" }: { id: string | undefined; className?: string }) {
  const symbol = symbolById(id);
  if (!symbol) return null;
  return (
    <button
      type="button"
      onClick={() => sayCard(symbol.id)}
      className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl print:h-12 print:w-12 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small local card, saved for offline use */}
      <img src={symbol.src} alt={`${symbol.alt}. Tap to hear it.`} width={56} height={56} className="h-full w-full" />
    </button>
  );
}

/** A labelled row of cards to practise with. Tap a card to hear it. */
export function CardStrip({ ids, title, className = "" }: { ids: string[]; title: string; className?: string }) {
  return (
    <div role="group" aria-label={title} className={`print:hidden ${className}`}>
      <p className="text-sm font-semibold text-ink-soft">{title} (tap to hear)</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {ids.map((id) => {
          const symbol = symbolById(id);
          return symbol ? (
            <li key={id}>
              <button
                type="button"
                onClick={() => sayCard(id)}
                className="w-24 rounded-xl border border-line bg-paper p-1 text-sm font-semibold hover:bg-sage-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small local card */}
                <img src={symbol.src} alt="" width={88} height={88} className="mx-auto h-20 w-20 rounded-lg" />
                <span className="block">{symbol.label}</span>
              </button>
            </li>
          ) : null;
        })}
      </ul>
    </div>
  );
}
