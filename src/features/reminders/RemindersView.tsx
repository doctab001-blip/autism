"use client";

import { useEffect, useRef, useState } from "react";
import { Card, PageTitle, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { downloadTextFile } from "@/lib/csv";
import { uid } from "@/lib/id";
import { isNative, requestNativeNotifications, syncNativeReminders } from "@/lib/native";
import {
  DAY_NAMES,
  EMPTY_REMINDERS,
  isReminderState,
  remindersToIcs,
  type ReminderState,
} from "@/lib/reminders";
import { useLocalStorage } from "@/lib/useLocalStorage";

const SUGGESTIONS = [
  { label: "Visual schedule check-in", time: "07:30" },
  { label: "Daily home practice (about 20 minutes)", time: "16:00" },
  { label: "Sensory break", time: "11:00" },
  { label: "Wind-down routine", time: "19:30" },
];

function notify(label: string) {
  const body = "Time for: " + label;
  if (navigator.serviceWorker?.controller) {
    void navigator.serviceWorker.ready.then((reg) => reg.showNotification("HomePath", { body, icon: "/icons/icon-192.png", tag: label }));
  } else {
    new Notification("HomePath", { body, icon: "/icons/icon-192.png" });
  }
}

export function RemindersView() {
  const [state, setState] = useLocalStorage<ReminderState>("homepath.reminders.v1", EMPTY_REMINDERS, isReminderState);
  const [label, setLabel] = useState("");
  const [time, setTime] = useState("16:00");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [message, setMessage] = useState("");
  const fired = useRef(new Set<string>());

  useEffect(() => {
    if (!isNative()) return;
    void syncNativeReminders(state.items, state.alerts).catch(() => undefined);
  }, [state.items, state.alerts]);

  useEffect(() => {
    if (isNative() || !state.alerts || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const id = window.setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      state.items.forEach((r) => {
        const key = `${now.toDateString()}-${r.id}-${hhmm}`;
        if (r.time === hhmm && r.days.includes(now.getDay()) && !fired.current.has(key)) {
          fired.current.add(key);
          notify(r.label);
        }
      });
    }, 15_000);
    return () => window.clearInterval(id);
  }, [state.alerts, state.items]);

  function add(l: string, t: string, d: number[]) {
    if (!l.trim() || d.length === 0) {
      setMessage("Add a name and choose at least one day.");
      return;
    }
    setState({ ...state, items: [...state.items, { id: uid(), label: l.trim().slice(0, 60), time: t, days: [...d].sort() }] });
    setLabel("");
    setMessage("Reminder added.");
  }

  async function toggleAlerts() {
    if (state.alerts) {
      setState({ ...state, alerts: false });
      return;
    }
    if (isNative()) {
      const ok = await requestNativeNotifications().catch(() => false);
      if (ok) {
        setState({ ...state, alerts: true });
        setMessage("Reminders are on. They will sound even when HomePath is closed.");
      } else {
        setMessage("Notifications were not allowed. You can turn them on in the phone’s Settings.");
      }
      return;
    }
    if (typeof Notification === "undefined") {
      setMessage("This browser can’t show alerts. Use the calendar file below instead.");
      return;
    }
    const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (permission === "granted") {
      setState({ ...state, alerts: true });
      setMessage("Alerts are on while HomePath is open.");
    } else {
      setMessage("Alerts were not allowed. You can use the calendar file instead.");
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Predictable days" title="Routine reminders">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          Set gentle reminders for the home routine. Everything stays on this device.
        </p>
      </PageTitle>

      <Card>
        <h2 className="text-xl font-semibold">Add a reminder</h2>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Ideas">
          {SUGGESTIONS.map((s) => (
            <button key={s.label} type="button" className={btnSecondary} onClick={() => { setLabel(s.label); setTime(s.time); }}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="mb-1 block font-semibold">What is it for?</span>
            <input className={inputClass} value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold">Time</span>
            <input type="time" className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
        </div>
        <fieldset className="mt-4">
          <legend className="mb-1 font-semibold">Days</legend>
          <div className="flex flex-wrap gap-2">
            {DAY_NAMES.map((name, d) => (
              <label key={name} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-4 has-[:checked]:border-spruce-700 has-[:checked]:bg-wash">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-spruce-700"
                  checked={days.includes(d)}
                  onChange={(e) => setDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))}
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" className={`${btnPrimary} mt-4`} onClick={() => add(label, time, days)}>
          Add reminder
        </button>
        <p role="status" aria-live="polite" className="mt-2 min-h-6 font-medium text-spruce-700">
          {message}
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Your reminders</h2>
        {state.items.length === 0 ? (
          <p className="mt-2 text-ink-soft">None yet. Add one above.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {[...state.items]
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">
                      <span className="font-mono">{r.time}</span> · {r.label}
                    </p>
                    <p className="text-sm text-ink-soft">{r.days.map((d) => DAY_NAMES[d]).join(", ")}</p>
                  </div>
                  <button
                    type="button"
                    className={btnSecondary}
                    aria-label={`Remove reminder ${r.label}`}
                    onClick={() => setState({ ...state, items: state.items.filter((x) => x.id !== r.id) })}
                  >
                    Remove
                  </button>
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Get the alerts on your phone</h2>
        <div className="mt-3 space-y-3">
          <p>
            <strong>Most reliable:</strong> download a calendar file and open it on your phone. Your
            calendar app then repeats each reminder every week and alerts you even when HomePath is closed.
          </p>
          <button
            type="button"
            className={btnPrimary}
            disabled={state.items.length === 0}
            onClick={() => downloadTextFile("homepath-reminders.ics", remindersToIcs(state.items, new Date()), "text/calendar;charset=utf-8")}
          >
            Download calendar file (.ics)
          </button>
          <p>
            <strong>Also:</strong> reminder alerts. In the HomePath app they sound even when it is closed. On the
            website they work only while HomePath is open on this device.
          </p>
          <button type="button" className={btnSecondary} aria-pressed={state.alerts} onClick={() => void toggleAlerts()}>
            {state.alerts ? "Alerts are on (turn off)" : "Turn on reminder alerts"}
          </button>
        </div>
      </Card>
    </div>
  );
}
