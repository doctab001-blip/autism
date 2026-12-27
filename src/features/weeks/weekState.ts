import type { PathState } from "@/features/path/usePathState";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const isWeekState = (v: unknown): v is PathState =>
  isRecord(v) && typeof v.started === "boolean" && isRecord(v.done) && isRecord(v.finished) && isRecord(v.notes);
