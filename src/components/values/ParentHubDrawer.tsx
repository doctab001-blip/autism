"use client";

import { useState, type FormEvent } from "react";
import { uid } from "@/lib/id";
import { photoToDataUrl } from "@/lib/media";
import { storeMedia } from "@/lib/mediaStore";
import { PICTURE_CHOICES, PILLAR_DEFAULTS } from "./data";
import { isLocalImage } from "./storage";
import { field, heading, panel, primary, secondary } from "./theme";
import { PILLARS, type PillarId, type Task } from "./types";

export function ParentHubDrawer({
  kidName,
  custom,
  doneCount,
  onAdd,
  onRemove,
  onReset,
}: {
  kidName: string;
  custom: Task[];
  doneCount: number;
  onAdd: (task: Task) => void;
  onRemove: (id: string) => void;
  onReset: () => void;
}) {
  const [message, setMessage] = useState("");
  const [picture, setPicture] = useState(PICTURE_CHOICES[0].src);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const title = text("title");
    const why = text("why");
    const path = text("path");
    if (!title || !why) return setMessage("Add a title and the reason why.");
    if (path && !(isLocalImage(path) && path.startsWith("/"))) {
      return setMessage("A picture address must start with / (a file on this site). To use your own picture, choose a photo.");
    }
    const pillar = text("pillar") as PillarId;
    const defaults = PILLAR_DEFAULTS[pillar];
    setBusy(true);
    let image = path || picture;
    try {
      const file = data.get("photo");
      if (file instanceof File && file.size > 0) image = await storeMedia(await photoToDataUrl(file));
    } catch {
      setBusy(false);
      return setMessage("That photo could not be opened. Try another one.");
    }
    const ifIDo = text("ifIDo");
    const then = text("then");
    onAdd({
      ...defaults,
      id: `custom-${uid()}`,
      custom: true,
      title,
      pillar,
      why,
      minutes: Math.min(120, Math.max(1, Number(text("minutes")) || 10)),
      causeEffect: { ifIDo: ifIDo || defaults.causeEffect.ifIDo, then: then || defaults.causeEffect.then },
      pausePrompt: text("pause") || defaults.pausePrompt,
      ageStretch: { starter: "Do it together with a grown-up.", independent: "Do it yourself, then show a grown-up." },
      steps: [],
      image,
      standIn: picture,
    });
    form.reset();
    setBusy(false);
    setMessage(`“${title}” was added.`);
  }

  return (
    <details className={`${panel} print:hidden`}>
      <summary className={`min-h-11 cursor-pointer py-2 text-2xl ${heading}`}>Parent Hub</summary>

      <h3 className={`mt-4 text-lg ${heading}`}>Start the day again</h3>
      <p>Clears today’s ticks for {kidName}. The journal stays.</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {confirming ? (
          <>
            <button
              type="button"
              className={primary}
              onClick={() => {
                onReset();
                setConfirming(false);
                setMessage(`Today’s ticks for ${kidName} were cleared. The journal is unchanged.`);
              }}
            >
              Yes, clear today’s ticks
            </button>
            <button type="button" className={secondary} onClick={() => setConfirming(false)}>Cancel</button>
          </>
        ) : (
          <button type="button" className={secondary} disabled={!doneCount} onClick={() => setConfirming(true)}>
            Reset daily completion
          </button>
        )}
      </div>

      <h3 className={`mt-5 text-lg ${heading}`}>Add your own task</h3>
      <form onSubmit={(e) => void submit(e)} className="mt-2 grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">Title<input name="title" required maxLength={60} className={field} /></label>
        <label className="font-semibold">
          Pillar
          <select name="pillar" className={field}>
            {PILLARS.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
          </select>
        </label>
        <label className="font-semibold">Minutes<input name="minutes" type="number" min={1} max={120} defaultValue={10} className={field} /></label>
        <label className="font-semibold">Why (the reason)<input name="why" required maxLength={160} className={field} /></label>
        <label className="font-semibold">If I… (optional)<input name="ifIDo" maxLength={100} placeholder="I feed the cat" className={field} /></label>
        <label className="font-semibold">then… (optional)<input name="then" maxLength={120} placeholder="she is not hungry" className={field} /></label>
        <label className="font-semibold sm:col-span-2">Pause prompt (optional)<input name="pause" maxLength={160} className={field} /></label>
        <label className="font-semibold">
          Picture
          <select className={field} value={picture} onChange={(e) => setPicture(e.target.value)}>
            {PICTURE_CHOICES.map((c) => (<option key={c.src} value={c.src}>{c.label}</option>))}
          </select>
        </label>
        <label className="font-semibold">Or your own photo<input name="photo" type="file" accept="image/*" className={field} /></label>
        <label className="font-semibold sm:col-span-2">
          Or a picture address on this site (optional)
          <input name="path" placeholder="/images/tasks/my-photo.jpeg" className={field} />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className={primary} disabled={busy}>Add task</button>
        </div>
      </form>
      <p role="status" className="mt-2 font-semibold">{message}</p>

      {custom.length ? (
        <>
          <h3 className={`mt-4 text-lg ${heading}`}>Your tasks</h3>
          <ul className="mt-2 space-y-2">
            {custom.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{t.title}</span>
                <button type="button" className={secondary} aria-label={`Remove ${t.title}`} onClick={() => onRemove(t.id)}>Remove</button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </details>
  );
}
