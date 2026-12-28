"use client";

import { CalmTimer } from "@/components/CalmTimer";

const PRESETS = [1, 2, 5, 10, 15];

/** The child board’s timer panel. It keeps counting while hidden. */
export function VisualTimer({ sound, hidden, onClose }: { sound: boolean; hidden: boolean; onClose: () => void }) {
  return (
    <section
      aria-label="Visual timer"
      hidden={hidden}
      className="w-full max-w-xl rounded-3xl border-4 border-sage-300 bg-paper p-5 text-center"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-sage-800">Timer</h2>
        <button type="button" onClick={onClose} className="min-h-12 rounded-xl px-4 font-semibold text-sage-800 underline">
          Hide
        </button>
      </div>
      <CalmTimer presets={PRESETS} sound={sound} />
    </section>
  );
}
