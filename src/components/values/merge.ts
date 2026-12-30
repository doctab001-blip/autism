import { DEFAULT_KIDS, JOURNAL_KEY, KIDS_KEY, RESETS_KEY, TASKS_KEY, isJournal, isKids, isResets, isTaskList } from "./storage";
import type { JournalEntry, KidId, Kids, Resets, Task } from "./types";

type Saved = Record<string, string>;
const IDS: KidId[] = ["kid1", "kid2"];

function read<T>(data: Saved, key: string, valid: (v: unknown) => v is T): T | undefined {
  try {
    const value: unknown = JSON.parse(data[key]);
    return valid(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Both lists by id. Where both hold the same id, this device's copy stays. */
function union<T extends { id: string }>(mine: T[], theirs: T[]): T[] {
  const ids = new Set(mine.map((x) => x.id));
  return [...mine, ...theirs.filter((x) => !ids.has(x.id))];
}

/** Which child on this device each child in the backup is: matched by name first, then by position. */
function matchKids(mine: Kids, theirs: Kids): Record<KidId, KidId> {
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const swapped = same(theirs.kid1.name, mine.kid2.name) || same(theirs.kid2.name, mine.kid1.name);
  const straight = same(theirs.kid1.name, mine.kid1.name) || same(theirs.kid2.name, mine.kid2.name);
  return swapped && !straight ? { kid1: "kid2", kid2: "kid1" } : { kid1: "kid1", kid2: "kid2" };
}

/**
 * Turns a backup's values items into "this device plus the backup", so restoring a second
 * parent's file never drops reflections or added tasks. Other items are returned unchanged.
 */
export function mergeValues(current: Saved, backup: Saved): Saved {
  const out = { ...backup };
  const myKids = read(current, KIDS_KEY, isKids);
  const theirKids = read(backup, KIDS_KEY, isKids);
  const map = matchKids(myKids ?? DEFAULT_KIDS, theirKids ?? DEFAULT_KIDS);
  // Names and levels already chosen on this device stay.
  if (myKids) delete out[KIDS_KEY];

  const theirJournal = read(backup, JOURNAL_KEY, isJournal);
  if (theirJournal) {
    const mine: JournalEntry[] = read(current, JOURNAL_KEY, isJournal) ?? [];
    // With no names saved here, the backup's own order is taken as it is.
    const moved = myKids ? theirJournal.map((e) => ({ ...e, kid: map[e.kid] })) : theirJournal;
    out[JOURNAL_KEY] = JSON.stringify(union(mine, moved));
  }

  const theirTasks = read(backup, TASKS_KEY, isTaskList);
  if (theirTasks) {
    const mine: Task[] = read(current, TASKS_KEY, isTaskList) ?? [];
    out[TASKS_KEY] = JSON.stringify(union(mine, theirTasks));
  }

  const theirResets = read(backup, RESETS_KEY, isResets);
  if (theirResets) {
    const resets: Resets = { ...(read(current, RESETS_KEY, isResets) ?? {}) };
    IDS.forEach((id) => {
      const at = theirResets[id];
      const to = myKids ? map[id] : id;
      if (at && at > (resets[to] ?? "")) resets[to] = at;
    });
    out[RESETS_KEY] = JSON.stringify(resets);
  }
  return out;
}
