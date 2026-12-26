import { Capacitor } from "@capacitor/core";
import type { Reminder } from "@/lib/reminders";

/** True only inside the installed iOS/Android app (never on the website). */
export function isNative(): boolean {
  return typeof window !== "undefined" && Capacitor.isNativePlatform();
}

/**
 * Opens the phone’s share sheet with a text file (backup, CSV, calendar file).
 * Browser-style downloads do not work inside an app web view, so the app saves the file
 * to its cache and hands it to the share sheet instead.
 */
export async function shareTextFile(filename: string, text: string, title: string): Promise<void> {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
    import("@capacitor/filesystem"),
    import("@capacitor/share"),
  ]);
  const written = await Filesystem.writeFile({
    path: filename,
    data: text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });
  await Share.share({ title, url: written.uri, dialogTitle: title });
}

/** A soft tap when a star is earned. Does nothing on the website. */
export async function softTap(): Promise<void> {
  if (!isNative()) return;
  try {
    const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    /* haptics are a nicety */
  }
}

/** A stable, positive 31-bit number for a reminder + weekday (notification ids must be integers). */
function notificationId(reminderId: string, day: number): number {
  let h = 7;
  for (const ch of `${reminderId}:${day}`) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h) % 2_000_000_000;
}

/** Asks for permission to show notifications. Returns true if granted. */
export async function requestNativeNotifications(): Promise<boolean> {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const current = await LocalNotifications.checkPermissions();
  if (current.display === "granted") return true;
  const asked = await LocalNotifications.requestPermissions();
  return asked.display === "granted";
}

/**
 * Replaces every scheduled reminder with the current list. Each reminder repeats weekly on its
 * days and fires even when the app is closed.
 */
export async function syncNativeReminders(items: Reminder[], enabled: boolean): Promise<void> {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
  }
  if (!enabled || items.length === 0) return;
  const notifications = items.flatMap((r) => {
    const [hour, minute] = r.time.split(":").map(Number);
    return r.days.map((day) => ({
      id: notificationId(r.id, day),
      title: "Autism Plan",
      body: `Time for: ${r.label}`,
      schedule: { on: { weekday: day + 1, hour, minute }, allowWhileIdle: true },
    }));
  });
  await LocalNotifications.schedule({ notifications });
}
