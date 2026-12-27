"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AgeGroup } from "@/data/clinicalMatrix";
import { say } from "@/lib/media";

const LEVELS = [
  { n: 1, label: "Calm", speech: "I feel calm", tone: "border-[#8cbf7f] bg-[#e6f2e1]" },
  { n: 2, label: "A bit unsure", speech: "I feel a bit unsure", tone: "border-[#e3c45c] bg-[#fbf2cd]" },
  { n: 3, label: "Worried", speech: "I feel worried", tone: "border-[#e5a25c] bg-[#fbe5cc]" },
  { n: 4, label: "Very upset", speech: "I feel very upset", tone: "border-[#e2857a] bg-[#fadcd7]" },
  { n: 5, label: "Too much", speech: "It is too much", tone: "border-[#cf7f92] bg-[#f6d9e0]" },
];

/**
 * Five-level feelings scale for the child board. Nothing is saved: it is a way to tell, not a record.
 * Any level is a fine answer.
 */
export function FeelingsScale({ age, sound, onClose }: { age: AgeGroup; sound: boolean; onClose: () => void }) {
  const [level, setLevel] = useState<number | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => dialog.current?.focus(), []);

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feelings-title"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-sage-50 p-3 outline-none"
    >
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="feelings-title" className="text-2xl font-bold">
            How big is the feeling?
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-full border border-sage-300 bg-paper px-4 font-semibold text-sage-800"
          >
            Close
          </button>
        </div>
        {/* Biggest at the top, like a thermometer. */}
        <ul className="mt-3 flex flex-col-reverse gap-2">
          {LEVELS.map((l) => (
            <li key={l.n}>
              <button
                type="button"
                aria-pressed={level === l.n}
                onClick={() => {
                  setLevel(l.n);
                  if (sound) say(l.speech);
                }}
                className={`flex w-full items-center gap-4 rounded-2xl border-4 p-2 text-left text-xl font-bold ${l.tone} ${
                  level === l.n ? "ring-4 ring-spruce-700" : ""
                }`}
              >
                {age === "teen" ? null : (
                  // eslint-disable-next-line @next/next/no-img-element -- small local picture, saved for offline use
                  <img src={`/steps/feeling-${l.n}.webp`} alt="" width={72} height={72} className="h-[4.5rem] w-[4.5rem] rounded-xl" />
                )}
                <span className="text-3xl tabular-nums">{l.n}</span>
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        {level && level > 1 ? (
          <Link
            href="/now?need=calm"
            className="mt-3 flex min-h-14 items-center justify-center rounded-full bg-gradient-to-b from-[#4a7fc9] to-[#244b8a] px-6 text-lg font-semibold text-white"
          >
            Do something calming
          </Link>
        ) : null}
      </div>
    </div>
  );
}
