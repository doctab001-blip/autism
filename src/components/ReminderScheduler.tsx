"use client";

import { useEffect } from "react";
import { getNotifier } from "@/lib/notifications";
import { EMPTY_REMINDERS, isReminderState, type ReminderState } from "@/lib/reminders";
import { useLocalStorage } from "@/lib/useLocalStorage";

/** Keeps reminders running on every page, not only the Reminders screen. */
export function ReminderScheduler() {
  const [state] = useLocalStorage<ReminderState>("homepath.reminders.v1", EMPTY_REMINDERS, isReminderState);
  useEffect(() => getNotifier().apply(state.items, state.alerts), [state.items, state.alerts]);
  return null;
}
