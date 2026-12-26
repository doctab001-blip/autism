"use client";

import { useEffect, useRef, useState } from "react";
import { playChime } from "@/lib/chime";

const PRESETS = [1, 2, 5, 10, 15];
const R = 54;

/** The remaining share of the dial, clockwise from 12 o’clock. */
function wedge(fraction: number): string {
  const angle = fraction * 2 * Math.PI;
  const x = 60 + R * Math.sin(angle);
  const y = 60 - R * Math.cos(angle);
  return `M60 60 L60 ${60 - R} A${R} ${R} 0 ${fraction > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`;
}

/**
 * A calm “time timer”: a solid wedge that quietly shrinks as time passes.
 * No ticking and no alarm; it ends with one soft chime (if sound is on).
 */
export function VisualTimer({ sound, hidden, onClose }: { sound: boolean; hidden: boolean; onClose: () => void }) {
  const [totalMs, setTotalMs] = useState(0);
  const [leftMs, setLeftMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const endRef = useRef(0);
  const totalMsRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + totalMsRef.current;
    const id = window.setInterval(() => {
      const left = Math.max(0, endRef.current - Date.now());
      setLeftMs(left);
      if (left === 0) {
        setRunning(false);
        playChime("celebrate", sound);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, runId, sound]);

  function start(minutes: number) {
    const ms = minutes * 60_000;
    // A tap here also lets iPhones play the finishing chime later.
    playChime("tap", sound);
    totalMsRef.current = ms;
    setTotalMs(ms);
    setLeftMs(ms);
    setRunning(true);
    setRunId((n) => n + 1);
  }

  const fraction = totalMs ? leftMs / totalMs : 0;
  const seconds = Math.ceil(leftMs / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const finished = totalMs > 0 && leftMs === 0;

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
      <div
        className="mx-auto my-3 w-56"
        role="timer"
        aria-label={finished ? "Time is up" : totalMs ? `${mins} minutes ${secs} seconds left` : "Timer not started"}
      >
        <svg viewBox="0 0 120 120" className="w-full" aria-hidden>
          <circle cx="60" cy="60" r="58" fill="#ffffff" stroke="#1c2b26" strokeWidth="2" />
          {fraction >= 1 ? (
            <circle cx="60" cy="60" r={R} fill="#1e4d3b" />
          ) : fraction > 0 ? (
            <path d={wedge(fraction)} fill="#1e4d3b" />
          ) : null}
          <circle cx="60" cy="60" r="3" fill="#1c2b26" />
        </svg>
        <p className="mt-2 text-3xl font-bold tabular-nums text-ink">
          {finished ? "✓ Time’s up" : totalMs ? `${mins}:${String(secs).padStart(2, "0")}` : "Choose a time"}
        </p>
      </div>
      <p role="status" className="sr-only">
        {finished ? "Time is up" : ""}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => start(m)}
            className="min-h-12 min-w-20 rounded-full border border-sage-300 bg-paper px-4 text-lg font-semibold text-sage-800 hover:bg-sage-50"
          >
            {m} min
          </button>
        ))}
        {totalMs ? (
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTotalMs(0);
              setLeftMs(0);
            }}
            className="min-h-12 rounded-full border border-sage-300 px-4 text-lg font-semibold text-sage-800 hover:bg-sage-50"
          >
            {running ? "Stop" : "Clear"}
          </button>
        ) : null}
      </div>
    </section>
  );
}
