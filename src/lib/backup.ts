import { importHomePathData, listHomePathData } from "@/lib/useLocalStorage";

const APP = "homepath-autism";
const MAX_BYTES = 2_000_000;
const MAX_KEYS = 60;

export interface BackupFile {
  app: typeof APP;
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

export function buildBackup(): BackupFile {
  return { app: APP, version: 1, exportedAt: new Date().toISOString(), data: listHomePathData() };
}

export type ParsedBackup =
  | { ok: true; data: Record<string, string>; exportedAt: string }
  | { ok: false; error: string };

/** Checks a chosen file before anything is written, so a bad file can never damage saved data. */
export function parseBackup(text: string): ParsedBackup {
  if (text.length > MAX_BYTES) return { ok: false, error: "That file is too large to be a HomePath backup." };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file is not a HomePath backup (it could not be read)." };
  }
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "That file is not a HomePath backup." };
  const file = raw as Partial<BackupFile>;
  if (file.app !== APP || file.version !== 1 || typeof file.data !== "object" || file.data === null) {
    return { ok: false, error: "That file is not a HomePath backup, or it is from a newer version." };
  }
  const entries = Object.entries(file.data);
  if (entries.length === 0) return { ok: false, error: "This backup has no saved items in it." };
  if (entries.length > MAX_KEYS) return { ok: false, error: "This backup has too many items." };
  const data: Record<string, string> = {};
  for (const [key, value] of entries) {
    if (!key.startsWith("homepath.") || typeof value !== "string") {
      return { ok: false, error: "This backup contains items that don’t belong to HomePath." };
    }
    try {
      JSON.parse(value);
    } catch {
      return { ok: false, error: "Part of this backup is damaged, so nothing was restored." };
    }
    data[key] = value;
  }
  return { ok: true, data, exportedAt: typeof file.exportedAt === "string" ? file.exportedAt : "" };
}

export function restoreBackup(data: Record<string, string>): void {
  importHomePathData(data);
}
