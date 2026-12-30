import { mergeValues } from "@/components/values/merge";
import * as values from "@/components/values/storage";
import { INTAKE_KEY, isStoredIntake } from "@/data/intake";
import { isTriedState } from "@/lib/tried";
import { weekStorageKey } from "@/data/weekPlans";
import { isWeekState } from "@/features/weeks/weekState";
import { isAbcLogList } from "@/lib/abc";
import { CHECKINS_KEY, isCheckInList } from "@/lib/checkins";
import { importMedia, isMediaRef, mediaId, readMedia } from "@/lib/mediaStore";
import { isReminderState } from "@/lib/reminders";
import { importHomePathData, listHomePathData } from "@/lib/useLocalStorage";

const APP = "homepath";
/** Backups made before photos moved to IndexedDB use this name. */
const LEGACY_APP = "homepath-autism";
/** Room for many recorded answers as well as photos. */
const MAX_BYTES = 200_000_000;
const MEDIA_URL = /^data:(image\/(jpeg|png|webp)|audio\/[\w.+-]+)(;[\w-]+=[^;,]+)*;base64,[A-Za-z0-9+/=]+$/;

export interface BackupFile {
  app: typeof APP;
  version: 1;
  exportedAt: string;
  /** localStorage keys and their raw JSON strings. */
  data: Record<string, string>;
  /** Photos and voice clips from IndexedDB, by id. */
  media?: Record<string, string>;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Every saved key NextStep owns, with a shape check. Anything else is refused. */
const CHECKS: Record<string, (v: unknown) => boolean> = {
  "homepath.profile.v1": (v) => isObject(v) && typeof v.age === "string" && typeof v.level === "string",
  "homepath.abc.logs.v1": isAbcLogList,
  [CHECKINS_KEY]: isCheckInList,
  "homepath.trials.v1": (v) => isObject(v) && Array.isArray(v.history),
  "homepath.board.config.v1": (v) => v === null || (isObject(v) && Array.isArray(v.tasks) && Array.isArray(v.rewards)),
  "homepath.board.progress.v1": (v) => isObject(v) && typeof v.stars === "number",
  "homepath.reminders.v1": isReminderState,
  "homepath.env.checklist.v1": (v) => typeof v === "object" && v !== null,
  "homepath.safety.flags.v1": (v) => typeof v === "object" && v !== null,
  "homepath.safety.providerQs.v1": (v) => typeof v === "object" && v !== null,
  "homepath.safety.screen.v1": (v) => typeof v === "object" && v !== null,
  "homepath.sensorydiet.v1": (v) => typeof v === "object" && v !== null,
  "homepath.tried.v1": isTriedState,
  [INTAKE_KEY]: (v) => v === null || isStoredIntake(v),
  "homepath.hardDay.v1": (v) => typeof v === "string",
  "homepath.path.feel-steady.v1": (v) => isObject(v) && typeof v.started === "boolean",
  [values.KIDS_KEY]: values.isKids,
  [values.TASKS_KEY]: values.isTaskList,
  [values.JOURNAL_KEY]: values.isJournal,
  [values.RESETS_KEY]: values.isResets,
  [weekStorageKey("asking")]: isWeekState,
  [weekStorageKey("bedtime-screens")]: isWeekState,
};

/** Every "idb:…" reference inside the saved items. */
function mediaRefs(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    if (isMediaRef(value)) out.add(value);
  } else if (typeof value === "object" && value !== null) {
    Object.values(value).forEach((v) => mediaRefs(v, out));
  }
  return out;
}

export async function buildBackup(): Promise<BackupFile> {
  const data = listHomePathData();
  Object.keys(data).forEach((k) => {
    if (!(k in CHECKS)) delete data[k];
  });
  const media: Record<string, string> = {};
  for (const raw of Object.values(data)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    for (const ref of mediaRefs(parsed)) {
      const url = await readMedia(ref);
      if (url) media[mediaId(ref)] = url;
    }
  }
  return { app: APP, version: 1, exportedAt: new Date().toISOString(), data, media };
}

export type ParsedBackup =
  | { ok: true; data: Record<string, string>; media: Record<string, string>; exportedAt: string }
  | { ok: false; error: string };

const fail = (error: string): ParsedBackup => ({ ok: false, error });

/** Checks a chosen file before anything is written, so a bad file can never damage saved data. */
export function parseBackup(text: string): ParsedBackup {
  if (text.length > MAX_BYTES) return fail("That file is too large to be a NextStep backup.");
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail("That file is not a NextStep backup (it could not be read).");
  }
  if (!isObject(raw) || (raw.app !== APP && raw.app !== LEGACY_APP) || raw.version !== 1 || !isObject(raw.data)) {
    return fail("That file is not a NextStep backup, or it is from a newer version.");
  }
  const entries = Object.entries(raw.data);
  if (entries.length === 0) return fail("This backup has no saved items in it.");
  const data: Record<string, string> = {};
  for (const [key, value] of entries) {
    if (!(key in CHECKS) || typeof value !== "string") {
      return fail("This backup contains items that don’t belong to NextStep.");
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      return fail("Part of this backup is damaged, so nothing was restored.");
    }
    if (!CHECKS[key](parsed)) return fail("Part of this backup is damaged, so nothing was restored.");
    data[key] = value;
  }
  const media: Record<string, string> = {};
  if (raw.media !== undefined) {
    if (!isObject(raw.media)) return fail("The photos and recordings in this backup are damaged.");
    for (const [id, value] of Object.entries(raw.media)) {
      if (!/^[\w-]{1,64}$/.test(id) || typeof value !== "string" || !MEDIA_URL.test(value)) {
        return fail("The photos and recordings in this backup are damaged.");
      }
      media[id] = value;
    }
  }
  return { ok: true, data, media, exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : "" };
}

/** Media first: if it cannot be saved, the existing items are left untouched. */
export async function restoreBackup(data: Record<string, string>, media: Record<string, string>): Promise<void> {
  await importMedia(media);
  importHomePathData(mergeValues(listHomePathData(), data));
}
