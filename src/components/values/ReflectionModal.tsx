"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { STEMS } from "./data";
import { chip, field, heading, primary, secondary } from "./theme";
import { FEELINGS, TWEAKS, type Feeling, type Task } from "./types";

export interface Reflection {
  feeling: Feeling;
  stem: string;
  note: string;
  tweak?: string;
}

export function ReflectionModal({
  task,
  kidName,
  firstStem,
  onSave,
  onClose,
}: {
  task: Task;
  kidName: string;
  /** Rotates the suggested question so it is not the same one every time. */
  firstStem: number;
  onSave: (r: Reflection) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const feelingRef = useRef<HTMLFieldSetElement>(null);
  const stems = STEMS[task.pillar];
  const [feeling, setFeeling] = useState<Feeling>();
  const [stem, setStem] = useState(stems[firstStem % stems.length].text);
  const [note, setNote] = useState("");
  const [tweak, setTweak] = useState<string>();
  const [tried, setTried] = useState(false);
  const noteOk = note.trim().length >= 5;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  /** Keeps Tab inside the dialog. Escape is handled by the dialog's cancel event. */
  function trap(e: KeyboardEvent) {
    if (e.key !== "Tab" || !ref.current) return;
    const items = [...ref.current.querySelectorAll<HTMLElement>("button, input, textarea")].filter(
      (el) => !(el instanceof HTMLInputElement && el.type === "radio" && !el.checked),
    );
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function submit() {
    setTried(true);
    if (!feeling) return feelingRef.current?.querySelector("button")?.focus();
    if (!noteOk) return noteRef.current?.focus();
    onSave({ feeling, stem, note: note.trim(), tweak });
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="reflect-title"
      aria-describedby="reflect-pause"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={trap}
      className="m-auto max-h-[92dvh] w-[min(40rem,calc(100%-1.5rem))] overflow-y-auto rounded-3xl border-0 bg-[var(--values-card,#FFFFFF)] p-5 text-[var(--values-ink,#3B2E26)] backdrop:bg-[#3B2E26]/50 sm:p-7"
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <h2 id="reflect-title" className={`text-2xl ${heading}`}>
          {kidName}: {task.title}
        </h2>
        <p id="reflect-pause" className="mt-3 rounded-2xl border-2 border-[var(--values-amber,#D98A2B)] bg-[var(--values-bg,#FAF6F0)] p-4">
          <strong>First, pause.</strong> {task.pausePrompt}
        </p>

        {task.safety ? <p className="mt-3 font-semibold">Safety: {task.safety}</p> : null}

        <fieldset ref={feelingRef} className="mt-5">
          <legend className="mb-2 font-semibold">1. How do you feel?</legend>
          <div className="flex flex-wrap gap-2">
            {FEELINGS.map((f) => (
              <button key={f} type="button" aria-pressed={feeling === f} className={chip(feeling === f)} onClick={() => setFeeling(f)}>
                {f}
              </button>
            ))}
          </div>
          {tried && !feeling ? <p role="alert" className="mt-2 font-semibold text-[#9b3f27]">Choose a feeling.</p> : null}
        </fieldset>

        <fieldset className="mt-5">
          <legend className="mb-2 font-semibold">2. Pick one question to think about</legend>
          {stems.map((s) => (
            <label key={s.id} className="flex min-h-11 items-center gap-3 py-1">
              <input type="radio" name="stem" className="h-5 w-5 accent-[#4F775A]" checked={stem === s.text} onChange={() => setStem(s.text)} />
              {s.text}
            </label>
          ))}
        </fieldset>

        <label className="mt-4 block font-semibold">
          3. Your answer
          <textarea
            ref={noteRef}
            className={`${field} mt-1 min-h-24 font-normal`}
            value={note}
            maxLength={500}
            aria-invalid={tried && !noteOk}
            aria-describedby="note-help"
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <p id="note-help" role={tried && !noteOk ? "alert" : undefined} className={`text-sm ${tried && !noteOk ? "font-semibold text-[#9b3f27]" : ""}`}>
          Write at least 5 letters. A grown-up can type your words.
        </p>

        <fieldset className="mt-4">
          <legend className="mb-2 font-semibold">Next time (you can skip this)</legend>
          <div className="flex flex-wrap gap-2">
            {TWEAKS.map((t) => (
              <button key={t} type="button" aria-pressed={tweak === t} className={chip(tweak === t)} onClick={() => setTweak(tweak === t ? undefined : t)}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className={secondary} onClick={onClose}>
            Not now
          </button>
          <button type="submit" className={primary}>
            Save and finish
          </button>
        </div>
      </form>
    </dialog>
  );
}
