"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { playChime } from "@/lib/chime";

const R = 52;
const LENGTH = 2 * Math.PI * R;

const REDUCED = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * A quiet ring that shrinks as time passes, with the time left in figures.
 * No ticking and no alarm; it ends with one soft chime (if sound is on).
 * With reduced motion the ring moves in twelfths; the figures stay exact.
 */
export function CalmTimer({
  minutes,
  presets,
  sound,
  hold = false,
}: {
  /** A fixed length, started with the Start button. */
  minutes?: number;
  /** Or a choice of lengths; tapping one starts it. */
  presets?: number[];
  sound: boolean;
  /** Freezes the countdown while the activity is paused. */
  hold?: boolean;
}) {
  const fixed = (minutes ?? 0) * 60_000;
  const [totalMs, setTotalMs] = useState(fixed);
  const [leftMs, setLeftMs] = useState(fixed);
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const leftRef = useRef(fixed);
  /** Bumped on every reset or new length, so an old countdown cannot write over it. */
  const run = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!running || hold) return;
    const mine = run.current;
    const end = Date.now() + leftRef.current;
    const tick = () => {
      leftRef.current = Math.max(0, end - Date.now());
      setLeftMs(leftRef.current);
      if (leftRef.current === 0) {
        window.clearInterval(id);
        setRunning(false);
        playChime("celebrate", sound);
      }
    };
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(id);
      if (run.current === mine) leftRef.current = Math.max(0, end - Date.now());
    };
  }, [running, hold, sound, runId]);

  /** Loads a length, stopped. */
  const set = (ms: number) => {
    run.current += 1;
    setRunId(run.current);
    leftRef.current = ms;
    setTotalMs(ms);
    setLeftMs(ms);
    setRunning(false);
  };

  /** A tap here also lets iPhones play the finishing chime later. */
  const begin = () => {
    playChime("tap", sound);
    setRunning(true);
  };

  const finished = totalMs > 0 && leftMs === 0;
  const started = totalMs > 0 && leftMs < totalMs;
  const share = totalMs ? leftMs / totalMs : 0;
  const shown = reduced ? Math.ceil(share * 12) / 12 : share;
  const seconds = Math.ceil(leftMs / 1000);
  const button =
    "min-h-12 rounded-full border border-sage-300 bg-paper px-5 font-semibold text-spruce-800 hover:bg-sage-50";

  return (
    <div className="text-center">
      <div
        className="relative mx-auto w-40"
        role="timer"
        aria-label={
          finished ? "Time is up" : totalMs ? `${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds left` : "Timer not started"
        }
      >
        <svg viewBox="0 0 120 120" className="w-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={R} fill="#f4f7fc" stroke="#dde9f8" strokeWidth="14" />
          {shown > 0 ? (
            <circle
              cx="60"
              cy="60"
              r={R}
              fill="none"
              stroke="#3667ad"
              strokeWidth="14"
              strokeDasharray={`${shown * LENGTH} ${LENGTH}`}
            />
          ) : null}
        </svg>
        <p aria-hidden className="absolute inset-0 grid place-items-center text-3xl font-bold tabular-nums text-ink">
          {finished ? "✓" : totalMs ? clock(seconds) : "–:––"}
        </p>
      </div>
      <p role="status" className="min-h-6 font-semibold text-spruce-800">
        {finished ? "Time’s up" : running && hold ? "Paused" : ""}
      </p>
      <div className="mt-1 flex flex-wrap justify-center gap-2">
        {presets?.map((m) => (
          <button
            key={m}
            type="button"
            className={button}
            onClick={() => {
              set(m * 60_000);
              begin();
            }}
          >
            {m} min
          </button>
        ))}
        {running ? (
          <button type="button" className={button} onClick={() => setRunning(false)}>
            Pause timer
          </button>
        ) : totalMs && !finished ? (
          <button type="button" className={button} onClick={begin}>
            {started ? "Resume timer" : "Start timer"}
          </button>
        ) : null}
        {started ? (
          <button type="button" className={button} onClick={() => set(totalMs)}>
            Reset
          </button>
        ) : null}
      </div>
    </div>
  );
}
