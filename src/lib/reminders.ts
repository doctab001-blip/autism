export interface Reminder {
  id: string;
  label: string;
  time: string; // "HH:MM" 24-hour, device local time
  days: number[]; // 0 = Sunday … 6 = Saturday
}

export interface ReminderState {
  items: Reminder[];
  alerts: boolean;
}

export const EMPTY_REMINDERS: ReminderState = { items: [], alerts: false };
export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const ICS_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as const;

export function isReminderState(v: unknown): v is ReminderState {
  if (typeof v !== "object" || v === null) return false;
  const s = v as ReminderState;
  return (
    typeof s.alerts === "boolean" &&
    Array.isArray(s.items) &&
    s.items.every(
      (r) =>
        typeof r === "object" &&
        r !== null &&
        typeof r.id === "string" &&
        typeof r.label === "string" &&
        /^\d{2}:\d{2}$/.test(r.time) &&
        Array.isArray(r.days) &&
        r.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
    )
  );
}

function icsEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A calendar file (.ics) with one weekly repeating event per reminder, each with an alert at the
 * start time. Phones fire these reliably even when HomePath is closed. Times are “floating”, so
 * they follow the phone’s own time zone.
 */
export function remindersToIcs(items: Reminder[], now: Date): string {
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HomePath Autism//Routine reminders//EN", "CALSCALE:GREGORIAN"];
  items.forEach((r) => {
    const first = new Date(now);
    for (let i = 0; i < 7 && !r.days.includes(first.getDay()); i++) first.setDate(first.getDate() + 1);
    const start = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}`;
    const [hh, mm] = r.time.split(":");
    const end = `${pad((Number(hh) + (Number(mm) >= 45 ? 1 : 0)) % 24)}${pad((Number(mm) + 15) % 60)}00`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${r.id}@homepath.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}T${hh}${mm}00`,
      `DTEND:${start}T${end}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${r.days.map((d) => ICS_DAYS[d]).join(",")}`,
      `SUMMARY:${icsEscape(r.label)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(r.label)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
