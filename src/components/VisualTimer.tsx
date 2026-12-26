"use client";

import { useEffect, useRef, useState } from "react";
import { playChime } from "@/lib/chime";

const PRESETS = [1, 2, 5, 10];
const R = 54;
const C = 2 * Math.PI * R;

/**
 * A calm “time timer”: a coloured disc that quietly shrinks as time passes.
 * No ticking and no alarm; it ends with one soft chime (if sound is on).
 */
export function VisualTimer({ sound, onClose }: { sound: boolean; onClose: () => void }) {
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
    totalMsRef.current = ms;
    setTotalMs(ms);
    setLeftMs(ms);
    setRunning(true);
    setRunId((n) => n + 1);
  }

  const fraction = totalMs ? leftMs / totalMs : 0;
  const mins = Math.floor(leftMs / 60_000);
  const secs = Math.ceil((leftMs % 60_000) / 1000) % 60;
  const finished = totalMs > 0 && leftMs === 0;

  return (
    <section aria-label="Visual timer" className="w-full max-w-xl rounded-3xl border-4 border-sage-300 bg-paper p-5 text-center">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-sage-800">Timer</h2>
        <button type="button" onClick={onClose} className="min-h-12 rounded-xl px-4 font-semibold text-sage-800 underline">
          Hide
        </button>
      </div>
      <div className="relative mx-auto my-3 h-44 w-44" role="timer" aria-label={finished ? "Time is up" : `${mins} minutes ${secs} seconds left`}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={R} fill="none" stroke="#ebf3ef" strokeWidth="12" />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#1e4d3b"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - fraction)}
          />
        </svg>
        <p className="absolute inset-0 grid place-items-center text-3xl font-bold tabular-nums text-ink">
          {finished ? "✓" : totalMs ? `${mins}:${String(secs).padStart(2, "0")}` : "–"}
        </p>
      </div>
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
        {running ? (
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTotalMs(0);
              setLeftMs(0);
            }}
            className="min-h-12 rounded-full border border-sage-300 px-4 text-lg font-semibold text-sage-800 hover:bg-sage-50"
          >
            Stop
          </button>
        ) : null}
      </div>
    </section>
  );
}
