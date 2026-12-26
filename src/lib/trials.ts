/** Practice-trial state ("homepath.trials.v1"). `sessions` was added later, so older data has none. */
export interface TrialSession {
  at: string; // ISO timestamp when the session was finished
  independent: number;
  prompted: number;
  none: number;
}
export interface TrialState {
  independent: number;
  prompted: number;
  none: number;
  history: number[]; // % independent for finished sessions (latest last)
  sessions?: TrialSession[];
}

export const EMPTY_TRIALS: TrialState = { independent: 0, prompted: 0, none: 0, history: [] };

export function isTrialState(v: unknown): v is TrialState {
  if (typeof v !== "object" || v === null) return false;
  const t = v as TrialState;
  return (
    typeof t.independent === "number" &&
    typeof t.prompted === "number" &&
    typeof t.none === "number" &&
    Array.isArray(t.history) &&
    (t.sessions === undefined || Array.isArray(t.sessions))
  );
}
