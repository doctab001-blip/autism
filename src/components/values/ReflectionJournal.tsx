"use client";

import { useState } from "react";
import { downloadTextFile } from "@/lib/csv";
import { isNative, shareTextFile } from "@/lib/native";
import { TaskImage } from "./TaskImage";
import { heading, panel, secondary } from "./theme";
import { PILLARS, pillarLabel, type JournalEntry } from "./types";

const SHOWN = 10;
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function ReflectionJournal({
  kidName,
  entries,
  week,
  imageFor,
  voiceFor,
}: {
  kidName: string;
  /** All of this child's entries, newest first. */
  entries: JournalEntry[];
  week: JournalEntry[];
  imageFor: (image: string) => string | undefined;
  voiceFor: (voice: string | undefined) => string | undefined;
}) {
  const [all, setAll] = useState(false);
  const [message, setMessage] = useState("");
  const counts = PILLARS.map((p) => ({ ...p, n: week.filter((e) => e.pillar === p.id).length }));
  const max = Math.max(1, ...counts.map((c) => c.n));
  const quiet = counts.filter((c) => c.n === 0).map((c) => c.label);
  const days = new Set(week.map((e) => new Date(e.at).toDateString())).size;

  async function download() {
    const name = "family-digest.json";
    const text = JSON.stringify(
      {
        child: kidName,
        exportedAt: new Date().toISOString(),
        reflections: week.map((e) => ({
          when: e.at, task: e.title, pillar: pillarLabel(e.pillar), feeling: e.feeling, level: e.level,
          question: e.stem, answer: e.note, voiceAnswer: !!e.voice, nextTime: e.tweak ?? null, talkAboutIt: e.question,
        })),
      },
      null,
      2,
    );
    try {
      if (isNative()) await shareTextFile(name, text, "Family digest");
      else downloadTextFile(name, text, "application/json");
      setMessage("Digest ready. It stays with you unless you share it.");
    } catch {
      setMessage("The digest was not saved.");
    }
  }

  return (
    <section aria-labelledby="journal-heading" className={`${panel} values-digest`}>
      <h2 id="journal-heading" className={`text-2xl ${heading}`}>{kidName}’s reflection journal</h2>

      <div className="mt-3 rounded-2xl bg-[var(--values-bg,#FAF6F0)] p-4">
        <h3 className={`text-lg ${heading}`}>Last 7 days</h3>
        <p>
          {week.length} {week.length === 1 ? "reflection" : "reflections"}, on {days} of 7 days.
        </p>
        <ul className="mt-2 space-y-1">
          {counts.map((c) => (
            <li key={c.id} className="grid grid-cols-[9.5rem_1fr_2rem] items-center gap-2 text-sm">
              <span>{c.label}</span>
              <span aria-hidden className="h-3 overflow-hidden rounded-full bg-[#eadfd2]">
                <span className="block h-full rounded-full bg-[var(--values-sage,#4F775A)]" style={{ width: `${(c.n / max) * 100}%` }} />
              </span>
              <span className="text-end font-semibold">{c.n}</span>
            </li>
          ))}
        </ul>
        {week.length && quiet.length ? (
          <p className="mt-3">
            <strong>Not visited yet:</strong> {quiet.join(", ")}. You could choose one together.
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 print:hidden">
        <button type="button" className={secondary} disabled={!week.length} onClick={() => void download()}>
          Download week (JSON)
        </button>
        <button type="button" className={secondary} disabled={!week.length} onClick={() => window.print()}>
          Print week
        </button>
      </div>
      <p role="status" className="mt-2 text-sm print:hidden">{message}</p>

      {entries.length ? (
        <ul className="mt-3 space-y-3">
          {entries.map((e, i) => {
            const inWeek = week.some((w) => w.id === e.id);
            // Older entries are folded on screen and left out of the printed week.
            const hidden = !all && i >= SHOWN;
            return (
              <li key={e.id} className={`avoid-break gap-3 rounded-2xl border border-[#eadfd2] p-3 sm:grid-cols-[9rem_1fr] ${hidden ? "hidden" : "grid"} ${inWeek ? "print:block" : "print:hidden"}`}>
                <TaskImage key={imageFor(e.image)} src={imageFor(e.image)} standIn={e.standIn} label={e.title} sizes="144px" className="self-start print:hidden" />
                <div className="min-w-0 break-words">
                  <h3 className={`text-lg ${heading}`}>{e.title}</h3>
                  <p className="text-sm">{when(e.at)} · Felt {e.feeling.toLowerCase()}</p>
                  <p className="mt-1 font-semibold">{e.stem}</p>
                  {e.note ? <p>{e.note}</p> : null}
                  {e.voice ? (
                    <>
                      <audio controls preload="none" src={voiceFor(e.voice)} aria-label={`Recorded answer: ${e.title}, ${when(e.at)}`} className="mt-1 max-w-full print:hidden" />
                      <p className="hidden print:block">(Answered by voice. Listen in the app.)</p>
                    </>
                  ) : null}
                  {e.tweak ? <p className="text-sm">Next time: {e.tweak}</p> : null}
                  <p className="mt-2 rounded-xl bg-[#fbe9d0] px-3 py-2">
                    <strong>Talk about it:</strong> {e.question}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3">Nothing here yet. Choose a task, do it, then reflect.</p>
      )}
      {entries.length > SHOWN ? (
        <button type="button" className={`${secondary} mt-3 print:hidden`} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${entries.length}`}
        </button>
      ) : null}
    </section>
  );
}
