/**
 * One interface for reminder alerts. The website uses the Notification API (shown through the
 * service worker); the iOS/Android app uses @capacitor/local-notifications (see native.ts).
 */
import { isNative, requestNativeNotifications, syncNativeReminders } from "@/lib/native";
import type { Reminder } from "@/lib/reminders";

export type Permission = "granted" | "denied" | "unsupported";

export interface ReminderNotifier {
  requestPermission(): Promise<Permission>;
  /** Puts the current reminders into effect. Returns a function that stops them. */
  apply(items: Reminder[], enabled: boolean): () => void;
}

let queue: Promise<unknown> = Promise.resolve();

const native: ReminderNotifier = {
  async requestPermission() {
    return (await requestNativeNotifications().catch(() => false)) ? "granted" : "denied";
  },
  apply(items, enabled) {
    // One at a time, so a slow earlier sync cannot cancel a newer schedule.
    queue = queue.then(() => syncNativeReminders(items, enabled)).catch(() => undefined);
    return () => {};
  },
};

/** A reminder still fires if the browser woke the page up to this much late. */
const LATE_MS = 120_000;
const fired = new Set<string>();

async function show(label: string, tag: string) {
  const options = { body: `Time for: ${label}`, icon: "/icons/icon-192.png", tag };
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification("Autism Plan", options);
    else new Notification("Autism Plan", options);
  } catch {
    /* some browsers refuse; the calendar file remains the reliable route */
  }
}

const web: ReminderNotifier = {
  async requestPermission() {
    if (typeof Notification === "undefined") return "unsupported";
    const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    return result === "granted" ? "granted" : "denied";
  },
  apply(items, enabled) {
    if (!enabled || items.length === 0 || typeof Notification === "undefined") return () => {};
    const check = () => {
      if (Notification.permission !== "granted") return;
      const now = new Date();
      items.forEach((r) => {
        if (!r.days.includes(now.getDay())) return;
        const [hour, minute] = r.time.split(":").map(Number);
        const late = now.getTime() - new Date(now).setHours(hour, minute, 0, 0);
        const key = `${now.toDateString()}-${r.id}-${r.time}`;
        if (late >= 0 && late < LATE_MS && !fired.has(key)) {
          fired.add(key);
          void show(r.label, key);
        }
      });
    };
    check();
    const id = window.setInterval(check, 15_000);
    return () => window.clearInterval(id);
  },
};

export const getNotifier = (): ReminderNotifier => (isNative() ? native : web);
