"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { sayCard } from "@/components/PictureCard";
import { VisualTimer } from "@/components/VisualTimer";
import { FeelingsScale } from "./FeelingsScale";
import { useProfile } from "@/context/ProfileContext";
import { cardFor } from "@/data/ageFit";
import { BOARD_LEARNING } from "@/data/learning";
import { BOARD_PRESETS, type AgeGroup } from "@/data/clinicalMatrix";
import {
  SYMBOL_CATEGORIES,
  SYMBOLS,
  spokenText,
  symbolById,
  symbolIdForLabel,
  symbolSrc,
  type SymbolCategory,
} from "@/data/symbols";
import { playChime } from "@/lib/chime";
import { uid } from "@/lib/id";
import { photoToDataUrl, recordVoice, say } from "@/lib/media";
import { deleteMedia, storeMedia, useMedia } from "@/lib/mediaStore";
import { softTap } from "@/lib/native";
import { useLocalStorage } from "@/lib/useLocalStorage";

interface BoardItem {
  id: string;
  label: string;
  emoji: string;
  /** Optional picture card id (see src/data/symbols.ts). */
  symbol?: string;
  /** Optional photo (IndexedDB reference, or an older inline data URL). Shown first. */
  photo?: string;
  /** Optional recorded voice (same storage) played instead of the computer voice. */
  voice?: string;
}
interface BoardConfig {
  tasks: BoardItem[];
  rewards: BoardItem[];
  bigReward: BoardItem;
  goal: number;
  sound: boolean;
}
type Phase = "first" | "then" | "celebrate";
interface Progress {
  stars: number;
  taskIdx: number;
  rewardIdx: number;
  phase: Phase;
}

const EMOJI_CHOICES = [
  "🧼", "👟", "🧸", "🎨", "🍎", "🦷", "📚", "🧹", "🍽️", "🎒", "🚿", "🧺", "🍳", "🚶", "🛏️", "👕",
  "🫧", "🎵", "😄", "📱", "🧱", "🍪", "🎧", "🎮", "🥤", "🎬", "🛝", "🚲", "🧩", "🎈", "🍿", "⭐",
];

const EMPTY_PROGRESS: Progress = { stars: 0, taskIdx: 0, rewardIdx: 0, phase: "first" };

function isItem(v: unknown): v is BoardItem {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as BoardItem).id === "string" &&
    typeof (v as BoardItem).label === "string" &&
    typeof (v as BoardItem).emoji === "string"
  );
}
function isConfig(v: unknown): v is BoardConfig | null {
  if (v === null) return true;
  if (typeof v !== "object") return false;
  const c = v as BoardConfig;
  return (
    Array.isArray(c.tasks) &&
    c.tasks.every(isItem) &&
    Array.isArray(c.rewards) &&
    c.rewards.every(isItem) &&
    isItem(c.bigReward) &&
    typeof c.goal === "number" &&
    typeof c.sound === "boolean"
  );
}
function isProgress(v: unknown): v is Progress {
  if (typeof v !== "object" || v === null) return false;
  const p = v as Progress;
  return (
    typeof p.stars === "number" &&
    typeof p.taskIdx === "number" &&
    typeof p.rewardIdx === "number" &&
    (p.phase === "first" || p.phase === "then" || p.phase === "celebrate")
  );
}

function presetConfig(age: AgeGroup, sound: boolean): BoardConfig {
  const preset = BOARD_PRESETS[age];
  const item = (id: string, t: { label: string; emoji: string }): BoardItem => ({
    id,
    ...t,
    symbol: symbolIdForLabel(t.label),
  });
  return {
    tasks: preset.tasks.map((t, i) => item(`preset-${age}-t${i}`, t)),
    rewards: preset.rewards.map((r, i) => item(`preset-${age}-r${i}`, r)),
    bigReward: item(`preset-${age}-big`, preset.bigReward),
    goal: 5,
    sound,
  };
}

const allItems = (c: BoardConfig) => [...c.tasks, ...c.rewards, c.bigReward];

/**
 * A saved board that is still the untouched starting set of another age (saved
 * only because sound or stars changed) follows the current age instead.
 */
function forAge(saved: BoardConfig | null, age: AgeGroup): BoardConfig {
  if (!saved) return presetConfig(age, true);
  const untouched = (["early", "school", "teen"] as const).some((other) => {
    if (other === age) return false;
    const preset = presetConfig(other, saved.sound);
    const key = (c: BoardConfig) =>
      JSON.stringify(allItems(c).map((i) => [i.id, i.label, i.emoji, i.symbol, i.photo, i.voice]));
    return key(preset) === key(saved);
  });
  return untouched ? { ...presetConfig(age, saved.sound), goal: saved.goal } : saved;
}
const forgetMedia = (item: BoardItem) => {
  void deleteMedia(item.photo);
  void deleteMedia(item.voice);
};

/** Turns a saved photo or voice reference into something the browser can show or play. */
const MediaUrl = createContext<(value: string | undefined) => string | undefined>(() => undefined);

/** The item’s own photo if it has one, then its picture card, otherwise its emoji. */
function ItemPicture({
  item,
  size,
  emojiClass = "text-8xl",
}: {
  item: BoardItem;
  size: string;
  emojiClass?: string;
}) {
  const url = useContext(MediaUrl);
  const { age } = useProfile();
  // A card the family picked stays; only the starting cards are swapped by age.
  const symbol = item.id.startsWith("preset-") ? cardFor(item.symbol, age) : item.symbol;
  const src = url(item.photo) ?? symbolSrc(symbol);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- small local picture, saved for offline use
    <img src={src} alt="" className={`${size} mx-auto block rounded-2xl object-cover`} />
  ) : (
    <span aria-hidden className={`block ${emojiClass}`}>
      {item.emoji}
    </span>
  );
}

function MediaControls({ item, update }: { item: BoardItem; update: (patch: Partial<BoardItem>) => void }) {
  const url = useContext(MediaUrl);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [recording, setRecording] = useState(false);
  const [note, setNote] = useState("");
  const btn =
    "min-h-12 rounded-xl border border-sage-300 bg-paper px-3 text-sm font-semibold text-sage-800 hover:bg-sage-50";
  const name = item.label || "this item";

  async function onPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const ref = await storeMedia(await photoToDataUrl(file));
      void deleteMedia(item.photo);
      update({ photo: ref });
      setNote("");
    } catch {
      setNote("That picture could not be used.");
    }
    input.value = "";
  }

  async function toggleRecord() {
    if (recording) {
      stopRef.current?.();
      return;
    }
    try {
      const rec = await recordVoice(4000);
      stopRef.current = rec.stop;
      setRecording(true);
      setNote("Recording… speak now (up to 4 seconds). Tap again to stop.");
      const ref = await storeMedia(await rec.result);
      void deleteMedia(item.voice);
      update({ voice: ref });
      setNote("Voice saved.");
    } catch {
      setNote("The microphone isn’t available. Check the browser’s permission.");
    } finally {
      setRecording(false);
      stopRef.current = null;
    }
  }

  const fileInput = (ref: React.RefObject<HTMLInputElement | null>, camera: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={camera ? "environment" : undefined}
      className="sr-only"
      tabIndex={-1}
      aria-label={`${camera ? "Take" : "Choose"} a photo for ${name}`}
      onChange={(e) => void onPhoto(e.target)}
    />
  );

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 ps-1">
      <button type="button" className={btn} aria-label={`Take photo for ${name}`} onClick={() => cameraRef.current?.click()}>
        📷 Take photo
      </button>
      {fileInput(cameraRef, true)}
      <button type="button" className={btn} aria-label={`Choose photo for ${name}`} onClick={() => galleryRef.current?.click()}>
        🖼️ Choose photo
      </button>
      {fileInput(galleryRef, false)}
      {item.photo ? (
        <button
          type="button"
          className={btn}
          onClick={() => {
            void deleteMedia(item.photo);
            update({ photo: undefined });
          }}
        >
          Remove photo
        </button>
      ) : null}
      <button type="button" className={btn} aria-pressed={recording} onClick={() => void toggleRecord()}>
        {recording ? "■ Stop" : item.voice ? "Re-record voice" : "Record voice"}
      </button>
      {item.voice ? (
        <>
          <button type="button" className={btn} onClick={() => say(item.label, url(item.voice))}>
            ▶ Play
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => {
              void deleteMedia(item.voice);
              update({ voice: undefined });
            }}
          >
            Remove voice
          </button>
        </>
      ) : null}
      {note ? (
        <span role="status" className="text-sm text-ink-soft">
          {note}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------ Settings editor ---------------------------- */

/** The whole picture library, filtered by category. Tapping a card says it and adds it. */
function LibraryPicker({
  legend,
  full,
  sound,
  onPick,
}: {
  legend: string;
  full: boolean;
  sound: boolean;
  onPick: (card: (typeof SYMBOLS)[number]) => void;
}) {
  const [category, setCategory] = useState<SymbolCategory>("daily-routine");
  return (
    <div className="mt-3" role="group" aria-label={`Picture cards for ${legend}`}>
      <p className="text-sm font-semibold text-ink-soft">Or add a picture card</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SYMBOL_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${
              category === c.id ? "border-sage-600 bg-sage-600 text-white" : "border-line bg-paper text-sage-800"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">
        {SYMBOLS.filter((c) => c.category === category).map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => {
                if (sound) sayCard(c.id);
                if (!full) onPick(c);
              }}
              className={`w-24 rounded-xl border border-line bg-paper p-1 text-sm hover:bg-sage-50 ${full ? "opacity-60" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local card */}
              <img src={c.src} alt="" width={64} height={64} className="mx-auto h-16 w-16 rounded-lg" />
              <span className="block">{c.label}</span>
              <span className="sr-only">{full ? " (list is full, tap to hear)" : " (add)"}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ItemEditor({
  legend,
  items,
  onChange,
  min,
  max,
  sound,
}: {
  legend: string;
  items: BoardItem[];
  /** Receives a function so that a slow photo or recording never overwrites newer edits. */
  onChange: (change: (items: BoardItem[]) => BoardItem[]) => void;
  min: number;
  max: number;
  sound: boolean;
}) {
  const update = (id: string, patch: Partial<BoardItem>) =>
    onChange((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  return (
    <fieldset className="rounded-2xl border border-line p-4">
      <legend className="px-2 text-lg font-semibold">{legend}</legend>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2">
            <label>
              <span className="sr-only">Picture for item {index + 1}</span>
              <select
                className="min-h-12 max-w-40 rounded-xl border border-line bg-paper px-2 text-base"
                value={symbolById(item.symbol) ? `s:${symbolById(item.symbol)?.id}` : item.emoji}
                onChange={(e) => {
                  const value = e.target.value;
                  if (!value.startsWith("s:")) return update(item.id, { emoji: value, symbol: undefined });
                  const chosen = SYMBOLS.find((c) => c.id === value.slice(2));
                  update(item.id, {
                    symbol: chosen?.id,
                    ...(chosen && item.label === "New" ? { label: chosen.label } : {}),
                  });
                }}
              >
                {SYMBOL_CATEGORIES.map((category) => (
                  <optgroup key={category.id} label={category.label}>
                    {SYMBOLS.filter((c) => c.category === category.id).map((c) => (
                      <option key={c.id} value={`s:${c.id}`}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <optgroup label="Emoji">
                  {(EMOJI_CHOICES.includes(item.emoji) ? EMOJI_CHOICES : [item.emoji, ...EMOJI_CHOICES]).map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label className="flex-1">
              <span className="sr-only">Name of item {index + 1}</span>
              <input
                className="min-h-12 w-full rounded-xl border border-line bg-paper px-3 text-base"
                value={item.label}
                maxLength={30}
                onChange={(e) => update(item.id, { label: e.target.value })}
              />
            </label>
            <button
              type="button"
              aria-label={`Remove ${item.label || "item"}`}
              disabled={items.length <= min}
              className="min-h-12 min-w-12 rounded-xl border border-line text-xl hover:bg-clay-50 disabled:opacity-40"
              onClick={() => {
                forgetMedia(item);
                onChange((list) => list.filter((i) => i.id !== item.id));
              }}
            >
              ×
            </button>
            <div className="w-full">
              <MediaControls item={item} update={(patch) => update(item.id, patch)} />
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={items.length >= max}
        className="mt-3 min-h-12 rounded-xl border border-sage-300 bg-paper px-4 font-semibold text-sage-800 hover:bg-sage-50 disabled:opacity-40"
        onClick={() => onChange((list) => [...list, { id: uid(), label: "New", emoji: "⭐" }])}
      >
        ＋ Add
      </button>
      {max > 1 ? (
        <LibraryPicker
          legend={legend}
          full={items.length >= max}
          sound={sound}
          onPick={(c) => onChange((list) => [...list, { id: uid(), label: c.label, emoji: "⭐", symbol: c.id }])}
        />
      ) : null}
    </fieldset>
  );
}

/* ---------------------------------- Board ---------------------------------- */

export function BoardView() {
  const { age, profile } = useProfile();
  const [stored, setStored] = useLocalStorage<BoardConfig | null>("homepath.board.config.v1", null, isConfig);
  const [progress, setProgress, resetProgress] = useLocalStorage<Progress>(
    "homepath.board.progress.v1",
    EMPTY_PROGRESS,
    isProgress,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [timerOpen, setTimerOpen] = useState(false);
  const [feelingsOpen, setFeelingsOpen] = useState(false);

  const config = forAge(stored, age);
  const change = (next: (c: BoardConfig) => BoardConfig) =>
    setStored((previous) => next(forAge(previous, age)));
  const updateConfig = (patch: Partial<BoardConfig>) => change((c) => ({ ...c, ...patch }));
  const url = useMedia(allItems(config).flatMap((i) => [i.photo, i.voice]));

  // Move photos and voices saved by earlier versions out of localStorage.
  const migrating = useRef(false);
  useEffect(() => {
    if (!stored || migrating.current) return;
    const inline = new Set(
      allItems(stored)
        .flatMap((i) => [i.photo, i.voice])
        .filter((v): v is string => !!v?.startsWith("data:")),
    );
    if (inline.size === 0) return;
    migrating.current = true;
    void (async () => {
      const moved = new Map<string, string>();
      for (const value of inline) moved.set(value, await storeMedia(value));
      if ([...moved].every(([from, to]) => from === to)) return; // IndexedDB unavailable: leave as is
      const swap = (i: BoardItem): BoardItem => ({
        ...i,
        ...(i.photo ? { photo: moved.get(i.photo) ?? i.photo } : {}),
        ...(i.voice ? { voice: moved.get(i.voice) ?? i.voice } : {}),
      });
      setStored((c) => c && { ...c, tasks: c.tasks.map(swap), rewards: c.rewards.map(swap), bigReward: swap(c.bigReward) });
      migrating.current = false;
    })();
  }, [stored, setStored]);

  const taskCount = config.tasks.length;
  const rewardCount = config.rewards.length;
  const goal = Math.min(5, Math.max(2, config.goal));
  const task = taskCount ? config.tasks[progress.taskIdx % taskCount] : null;
  const reward = rewardCount ? config.rewards[progress.rewardIdx % rewardCount] : null;
  const phase: Phase = progress.phase;
  const stars = Math.min(progress.stars, goal);

  /** Tapping a card says its name, unless sound is off. */
  const speak = (item: BoardItem) => {
    if (config.sound) say(spokenText(item.label, item.symbol), url(item.voice));
  };

  function done() {
    if (phase !== "first" || !task) return;
    void softTap();
    const nextStars = progress.stars + 1;
    if (nextStars >= goal) {
      playChime("celebrate", config.sound);
      setProgress({ ...progress, stars: goal, phase: "celebrate" });
    } else {
      playChime("star", config.sound);
      setProgress({ ...progress, stars: nextStars, phase: "then" });
    }
  }

  function nextTask() {
    if (phase !== "then") return;
    playChime("tap", config.sound);
    setProgress({
      ...progress,
      taskIdx: (progress.taskIdx + 1) % Math.max(taskCount, 1),
      phase: "first",
    });
  }

  function newRound() {
    playChime("tap", config.sound);
    setProgress({
      stars: 0,
      taskIdx: (progress.taskIdx + 1) % Math.max(taskCount, 1),
      rewardIdx: 0,
      phase: "first",
    });
  }

  function tapReward() {
    if (phase !== "first" || rewardCount < 2) {
      if (reward) speak(reward);
      return;
    }
    const rewardIdx = (progress.rewardIdx + 1) % rewardCount;
    setProgress({ ...progress, rewardIdx });
    speak(config.rewards[rewardIdx]);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setNotice("");
    } catch {
      setNotice("Full screen isn’t available here. On iPad, use Share → Add to Home Screen.");
    }
  }

  function onDialogKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") setSettingsOpen(false);
  }

  const chip =
    "inline-flex min-h-12 items-center gap-2 rounded-full border border-sage-300 bg-paper/90 px-4 text-base font-semibold text-sage-800 hover:bg-sage-50";

  return (
    <MediaUrl value={url}>
    <div className="relative flex min-h-dvh select-none flex-col bg-sage-50 text-ink">
      {feelingsOpen ? <FeelingsScale age={age} sound={config.sound} onClose={() => setFeelingsOpen(false)} /> : null}
      {/* Quiet top bar (hidden when printing) */}
      <header className="flex flex-wrap items-center justify-between gap-2 p-3 print:hidden">
        <Link href="/today" className={chip}>
          ← Back
        </Link>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip} onClick={() => setFeelingsOpen(true)}>
            💬 Feelings
          </button>
          <button
            type="button"
            className={chip}
            aria-expanded={toolsOpen}
            aria-controls="board-tools"
            onClick={() => setToolsOpen((o) => !o)}
          >
            ⚙️ Grown-ups
          </button>
        </div>
        {toolsOpen ? (
          <div id="board-tools" className="flex w-full flex-wrap justify-end gap-2">
            <button
              type="button"
              className={chip}
              aria-pressed={config.sound}
              onClick={() => {
                const next = !config.sound;
                updateConfig({ sound: next });
                playChime("tap", next);
              }}
            >
              {config.sound ? "🔔 Sound on" : "🔕 Sound off"}
            </button>
            <button type="button" className={chip} aria-pressed={timerOpen} onClick={() => setTimerOpen((o) => !o)}>
              ⏳ Timer
            </button>
            <button type="button" className={chip} onClick={toggleFullscreen}>
              ⛶ Full screen
            </button>
            <button type="button" className={chip} onClick={() => setSettingsOpen(true)}>
              ✏️ Edit board
            </button>
            <details className="w-full max-w-xl rounded-2xl border border-line bg-paper px-4 py-2">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">About these tasks</summary>
              <ul className="space-y-2 pb-2 text-start">
                {config.tasks.map((t) =>
                  BOARD_LEARNING[t.label] ? (
                    <li key={t.id}>
                      <span className="font-semibold">{t.label}.</span> What you’re gaining: {BOARD_LEARNING[t.label][0]} Why
                      do it: {BOARD_LEARNING[t.label][1]}
                    </li>
                  ) : null,
                )}
              </ul>
              <p className="pb-2 text-sm">
                Similar to try:{" "}
                {BOARD_PRESETS[age].tasks
                  .map((p) => p.label)
                  .filter((label) => !config.tasks.some((t) => t.label === label))
                  .join(" · ") || "swap the order of today’s tasks, or add one your child chooses."}
              </p>
            </details>
          </div>
        ) : null}
      </header>

      {/* Child-facing board */}
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-6 print:hidden">
        <h1 className="sr-only">My First–Then board</h1>
        {notice ? (
          <p role="status" className="rounded-xl bg-sand-100 p-3 text-center">
            {notice}
          </p>
        ) : null}
        {!task || !reward ? (
          <p className="max-w-md rounded-2xl bg-paper p-6 text-center text-2xl">
            Ask a grown-up to add a task and a reward: tap ⚙️ Grown-ups, then Edit board.
          </p>
        ) : (
          <>
            <div className="grid w-full max-w-5xl items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
              <section
                aria-label="First"
                className={`relative rounded-3xl border-4 p-6 text-center transition-opacity ${
                  phase === "first"
                    ? "border-sage-600 bg-paper"
                    : "border-sage-200 bg-sage-100 opacity-70"
                }`}
              >
                <button
                  type="button"
                  onClick={() => speak(task)}
                  aria-label={`First: ${task.label}. Tap to hear it.`}
                  className="block w-full rounded-2xl"
                >
                  <span className="block text-3xl font-bold uppercase tracking-wide text-sage-700">First</span>
                  <span aria-hidden className="absolute end-4 top-4 text-2xl">
                    🔊
                  </span>
                  <span className="mt-3 block">
                    {phase === "first" ? (
                      <ItemPicture item={task} size="h-44 w-44" />
                    ) : (
                      <span aria-hidden className="block text-8xl">
                        ✅
                      </span>
                    )}
                  </span>
                  <span className="mt-3 block text-4xl font-bold">{task.label}</span>
                </button>
              </section>

              <div aria-hidden className="hidden items-center text-6xl text-sage-500 md:flex">
                ➜
              </div>
              <div aria-hidden className="text-center text-5xl text-sage-500 md:hidden">
                ⬇
              </div>

              <div className="relative flex">
              <button
                type="button"
                aria-label={`Say “${reward.label}” again`}
                onClick={() => say(spokenText(reward.label, reward.symbol), url(reward.voice))}
                className="absolute end-3 top-3 z-10 grid h-12 w-12 place-items-center rounded-full border border-sage-300 bg-paper text-2xl hover:bg-sage-50"
              >
                🔊
              </button>
              <button
                type="button"
                onClick={tapReward}
                className={`w-full rounded-3xl border-4 p-6 text-center transition-all ${
                  phase === "then"
                    ? "soft-pop border-calm-600 bg-calm-50"
                    : "border-calm-200 bg-paper"
                }`}
              >
                <span className="block text-3xl font-bold uppercase tracking-wide text-calm-700">Then</span>
                <span className="mt-3 block">
                  <ItemPicture item={reward} size="h-44 w-44" />
                </span>
                <span className="mt-3 block text-4xl font-bold">{reward.label}</span>
                {phase === "first" && rewardCount > 1 ? (
                  <span className="mt-2 block text-base text-ink-soft">Tap to choose</span>
                ) : null}
              </button>
              </div>
            </div>

            {/* 5-star token economy */}
            <div
              className="flex items-center gap-1 rounded-full bg-paper px-2 py-3 min-[360px]:px-3 sm:gap-2 sm:px-6"
              role="img"
              aria-label={`${stars} of ${goal} stars earned`}
            >
              {Array.from({ length: goal }, (_, i) => (
                <span
                  key={i}
                  aria-hidden
                  className={`text-4xl transition-transform min-[360px]:text-5xl sm:text-6xl ${
                    i < stars ? "soft-pop" : "opacity-30 grayscale"
                  }`}
                >
                  ⭐
                </span>
              ))}
            </div>

            <VisualTimer sound={config.sound} hidden={!timerOpen} onClose={() => setTimerOpen(false)} />

            {phase === "first" ? (
              <button
                type="button"
                onClick={done}
                className="min-h-24 w-full max-w-xl rounded-3xl bg-sage-600 px-8 text-4xl font-bold text-white shadow-md hover:bg-sage-700"
              >
                All done ✓
              </button>
            ) : null}
            {phase === "then" ? (
              <div className="w-full max-w-xl space-y-3 text-center">
                <p className="text-3xl font-bold text-calm-700" role="status">
                  Great job! Time for {reward.label}!
                </p>
                <button
                  type="button"
                  onClick={nextTask}
                  className="min-h-24 w-full rounded-3xl bg-calm-600 px-8 text-4xl font-bold text-white shadow-md hover:bg-calm-700"
                >
                  Finished, next ➜
                </button>
              </div>
            ) : null}

            {/* Visual queue of today's tasks */}
            <ol className="flex flex-wrap justify-center gap-3" aria-label="Tasks">
              {config.tasks.map((t, i) => {
                const current = i === progress.taskIdx % taskCount;
                const past = i < progress.taskIdx % taskCount;
                return (
                  <li key={t.id} aria-current={current ? "step" : undefined}>
                    <button
                      type="button"
                      onClick={() => speak(t)}
                      className={`grid h-20 w-20 place-items-center rounded-2xl border-2 ${
                        current
                          ? "border-sage-600 bg-paper"
                          : past
                            ? "border-sage-200 bg-sage-100 opacity-60"
                            : "border-line bg-paper/70"
                      }`}
                    >
                      {past ? (
                        <span aria-hidden className="text-4xl">
                          ✅
                        </span>
                      ) : (
                        <ItemPicture item={t} size="h-16 w-16" emojiClass="text-4xl" />
                      )}
                      <span className="sr-only">{t.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </main>

      {/* Celebration overlay */}
      {phase === "celebrate" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="You earned your big reward"
          className="fixed inset-0 z-40 grid place-items-center bg-sage-50/95 p-6 print:hidden"
        >
          <div className="soft-pop max-w-2xl rounded-3xl border-4 border-calm-600 bg-paper p-10 text-center">
            <p className="text-3xl font-bold text-calm-700">All {goal} stars! 🎉</p>
            <button type="button" onClick={() => speak(config.bigReward)} className="mt-4 block w-full rounded-2xl">
              <ItemPicture item={config.bigReward} size="h-48 w-48" emojiClass="text-9xl" />
              <span className="mt-4 block text-5xl font-bold">{config.bigReward.label}</span>
            </button>
            <button
              type="button"
              autoFocus
              onClick={newRound}
              className="mt-8 min-h-20 w-full rounded-3xl bg-sage-600 px-8 text-3xl font-bold text-white hover:bg-sage-700"
            >
              Start again
            </button>
          </div>
        </div>
      ) : null}

      {/* Settings for grown-ups */}
      {settingsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-settings-h"
          onKeyDown={onDialogKey}
          className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 p-3 print:hidden sm:p-8"
        >
          <div className="mx-auto max-w-2xl select-text rounded-3xl bg-canvas p-5 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <h2 id="board-settings-h" className="text-2xl font-bold">
                Grown-up settings
              </h2>
              <button
                type="button"
                autoFocus
                onClick={() => setSettingsOpen(false)}
                className="min-h-12 rounded-xl bg-sage-600 px-5 font-semibold text-white hover:bg-sage-700"
              >
                Done
              </button>
            </div>
            <p className="mt-1 text-ink-soft">
              Change tasks and rewards for {profile.title}. Changes save on this device only.
            </p>

            <div className="mt-5 space-y-4">
              <ItemEditor
                legend="Tasks (First…)"
                items={config.tasks}
                sound={config.sound}
                min={1}
                max={8}
                onChange={(fn) => change((c) => ({ ...c, tasks: fn(c.tasks) }))}
              />
              <ItemEditor
                legend="Rewards (Then…)"
                items={config.rewards}
                sound={config.sound}
                min={1}
                max={4}
                onChange={(fn) => change((c) => ({ ...c, rewards: fn(c.rewards) }))}
              />
              <ItemEditor
                legend="Big reward (when all stars are earned)"
                items={[config.bigReward]}
                sound={config.sound}
                min={1}
                max={1}
                onChange={(fn) => change((c) => ({ ...c, bigReward: fn([c.bigReward])[0] ?? c.bigReward }))}
              />
              <fieldset className="rounded-2xl border border-line p-4">
                <legend className="px-2 text-lg font-semibold">Stars needed for the big reward</legend>
                <div className="flex gap-2" role="radiogroup" aria-label="Stars needed">
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={goal === n}
                      onClick={() => {
                        updateConfig({ goal: n });
                        if (progress.stars > n) setProgress({ ...progress, stars: n });
                      }}
                      className={`min-h-12 min-w-14 rounded-xl border px-4 text-lg font-semibold ${
                        goal === n
                          ? "border-sage-600 bg-sage-600 text-white"
                          : "border-line bg-paper hover:bg-sage-50"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  Start with 2–3 stars for children who need very quick rewards, then build toward 5.
                </p>
              </fieldset>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="min-h-12 rounded-xl border border-sage-300 bg-paper px-4 font-semibold text-sage-800 hover:bg-sage-50"
                onClick={() => {
                  allItems(config).forEach(forgetMedia);
                  setStored(presetConfig(age, config.sound));
                  resetProgress();
                }}
              >
                Load suggestions for {profile.title}
              </button>
              <button
                type="button"
                className="min-h-12 rounded-xl border border-sage-300 bg-paper px-4 font-semibold text-sage-800 hover:bg-sage-50"
                onClick={resetProgress}
              >
                Reset stars
              </button>
              <button
                type="button"
                className="min-h-12 rounded-xl border border-sage-300 bg-paper px-4 font-semibold text-sage-800 hover:bg-sage-50"
                onClick={() => window.print()}
              >
                🖨️ Print visual schedule
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Print-only visual schedule */}
      <div className="hidden p-6 print:block">
        <p className="mb-1 text-3xl font-bold">My First–Then schedule</p>
        <p className="mb-4 text-sm">Tick each box when it is finished. Stars earned lead to: {config.bigReward.emoji} {config.bigReward.label}</p>
        <ol className="grid grid-cols-2 gap-4">
          {config.tasks.map((t) => (
            <li key={t.id} className="avoid-break rounded-2xl border-2 border-black p-4 text-center">
              <ItemPicture item={t} size="h-28 w-28" emojiClass="text-5xl" />
              <div className="mt-2 text-2xl font-bold">{t.label}</div>
              <div className="mt-2 text-3xl" aria-hidden>
                ☐
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex items-center gap-3 text-5xl" aria-hidden>
          {Array.from({ length: goal }, (_, i) => (
            <span key={i}>☆</span>
          ))}
        </div>
        <p className="mt-4 text-xl font-bold">
          Then: {config.rewards.map((r) => `${r.emoji} ${r.label}`).join("   or   ")}
        </p>
      </div>
    </div>
    </MediaUrl>
  );
}
