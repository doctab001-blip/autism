"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const read = () => new Date().toDateString();

/** Today, known only in the browser (null while the pages are pre-built). */
export function useToday(): Date | null {
  const day = useSyncExternalStore(noopSubscribe, read, () => "");
  return day ? new Date(day) : null;
}
