import { FEELINGS, PILLARS, type JournalEntry, type KidId, type Kids, type Resets, type Task } from "./types";

export const KIDS_KEY = "homepath.values.kids.v1";
export const TASKS_KEY = "homepath.values.tasks.v1";
export const JOURNAL_KEY = "homepath.values.journal.v1";
export const RESETS_KEY = "homepath.values.resets.v1";

export const DEFAULT_KIDS: Kids = {
  kid1: { name: "Leo", level: "starter" },
  kid2: { name: "Maya", level: "starter" },
};
export const NO_TASKS: Task[] = [];
export const NO_ENTRIES: JournalEntry[] = [];
export const NO_RESETS: Resets = {};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: Record<string, unknown>, keys: string[]) => keys.every((k) => typeof v[k] === "string");
const isPillar = (v: unknown) => PILLARS.some((p) => p.id === v);
const isKidId = (v: unknown) => v === "kid1" || v === "kid2";
const isLevel = (v: unknown) => v === "starter" || v === "independent";
/** Only pictures held by this app or this device: nothing is ever fetched from elsewhere. */
export const isLocalImage = (v: unknown) => typeof v === "string" && /^(\/(?![/\\])[^?#\\]*$|idb:|data:image\/)/.test(v);
const optionalVoice = (v: unknown) => v === undefined || (typeof v === "string" && /^(idb:|data:audio\/)/.test(v));
const optionalImage = (v: unknown) => v === undefined || isLocalImage(v);

export function isKids(v: unknown): v is Kids {
  return isObject(v) && ["kid1", "kid2"].every((id) => {
    const kid = v[id];
    return isObject(kid) && typeof kid.name === "string" && isLevel(kid.level);
  });
}

export function isTaskList(v: unknown): v is Task[] {
  return Array.isArray(v) && v.every((t) =>
    isObject(t) &&
    strings(t, ["id", "title", "why", "pausePrompt", "realWorldTransfer", "talkQuestion"]) &&
    isPillar(t.pillar) && typeof t.minutes === "number" && isLocalImage(t.image) && optionalImage(t.standIn) &&
    isObject(t.causeEffect) && strings(t.causeEffect, ["ifIDo", "then"]) &&
    isObject(t.ageStretch) && strings(t.ageStretch, ["starter", "independent"]) &&
    Array.isArray(t.steps) && t.steps.every((s) => typeof s === "string"),
  );
}

export function isJournal(v: unknown): v is JournalEntry[] {
  return Array.isArray(v) && v.every((e) =>
    isObject(e) &&
    strings(e, ["id", "taskId", "title", "at", "stem", "note", "question"]) &&
    isKidId(e.kid) && isPillar(e.pillar) && isLevel(e.level) && isLocalImage(e.image) && optionalImage(e.standIn) && optionalVoice(e.voice) &&
    FEELINGS.some((f) => f === e.feeling),
  );
}

export const isResets = (v: unknown): v is Resets => isObject(v) && Object.values(v).every((x) => typeof x === "string");

/** Task ids this child has finished today, ignoring anything before the last reset. */
export function doneToday(journal: JournalEntry[], resets: Resets, kid: KidId, today: Date | null): Set<string> {
  if (!today) return new Set();
  const day = today.toDateString();
  const since = resets[kid] ?? "";
  return new Set(
    journal.filter((e) => e.kid === kid && e.at > since && new Date(e.at).toDateString() === day).map((e) => e.taskId),
  );
}

/** This child's entries from the last seven calendar days, today included, newest first. */
export function lastWeek(journal: JournalEntry[], kid: KidId, today: Date | null): JournalEntry[] {
  if (!today) return [];
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6).getTime();
  return journal.filter((e) => e.kid === kid && new Date(e.at).getTime() >= start).sort((a, b) => b.at.localeCompare(a.at));
}
