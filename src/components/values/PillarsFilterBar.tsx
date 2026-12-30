"use client";

import { useState } from "react";
import { chip, field, heading, panel } from "./theme";
import { PILLARS, type KidId, type Kids, type Level, type PillarId } from "./types";
import { DEFAULT_KIDS } from "./storage";

export type Filter = PillarId | "all";

export function PillarsFilterBar({
  filter,
  onFilter,
  kids,
  kid,
  onKid,
  onKidChange,
}: {
  filter: Filter;
  onFilter: (f: Filter) => void;
  kids: Kids;
  kid: KidId;
  onKid: (k: KidId) => void;
  onKidChange: (k: KidId, change: Partial<Kids[KidId]>) => void;
}) {
  return (
    <section aria-labelledby="who-heading" className={panel}>
      <h2 id="who-heading" className={`text-2xl ${heading}`}>Who is doing this?</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a child">
        {(["kid1", "kid2"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={kid === id} className={chip(kid === id)} onClick={() => onKid(id)}>
            {kids[id].name}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <NameField key={`${kid}:${kids[kid].name}`} kid={kid} name={kids[kid].name} onSave={(name) => onKidChange(kid, { name })} />
        <label className="text-sm font-semibold">
          Level
          <select
            className={`${field} mt-1 block`}
            value={kids[kid].level}
            onChange={(e) => onKidChange(kid, { level: e.target.value as Level })}
          >
            <option value="starter">Starter (with help)</option>
            <option value="independent">Independent (on my own)</option>
          </select>
        </label>
      </div>
      <h2 className={`mt-5 text-2xl ${heading}`}>Pillars</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter tasks by pillar">
        {[{ id: "all" as const, label: "All" }, ...PILLARS].map((p) => (
          <button key={p.id} type="button" aria-pressed={filter === p.id} className={chip(filter === p.id)} onClick={() => onFilter(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Saves when the field is left or Enter is pressed; an empty name goes back to the default. */
function NameField({ kid, name, onSave }: { kid: KidId; name: string; onSave: (name: string) => void }) {
  const [draft, setDraft] = useState(name);
  const save = () => {
    const next = draft.trim() || DEFAULT_KIDS[kid].name;
    setDraft(next);
    if (next !== name) onSave(next);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <label className="text-sm font-semibold">
        Name (first name or nickname)
        <input className={`${field} mt-1 block`} value={draft} maxLength={20} onChange={(e) => setDraft(e.target.value)} onBlur={save} />
      </label>
    </form>
  );
}
