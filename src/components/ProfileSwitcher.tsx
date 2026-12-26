"use client";

import { useState } from "react";
import { useProfile } from "@/context/ProfileContext";
import {
  AGE_GROUPS,
  AGE_META,
  LEVEL_META,
  SUPPORT_LEVELS,
  type AgeGroup,
  type SupportLevel,
} from "@/data/clinicalMatrix";

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; title: string; sub: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-1 flex-col gap-1">
      <span className="text-sm font-semibold text-ink-soft">{label}</span>
      <div className="grid grid-cols-3 gap-1 rounded-full border border-white/80 bg-white/55 p-1 shadow-card backdrop-blur-md">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`min-h-12 rounded-full px-2 py-1 text-center leading-tight transition-all duration-200 ${
                selected
                  ? "bg-gradient-to-b from-[#4a7fc9] to-[#244b8a] text-white shadow-lift"
                  : "text-sage-800 hover:bg-white/70"
              }`}
            >
              <span className="block text-sm font-semibold">{option.title}</span>
              <span className={`block text-xs ${selected ? "text-white/85" : "text-ink-soft"}`}>
                {option.sub}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProfileSwitcher() {
  const { age, level, setAge, setLevel, profile } = useProfile();
  const [open, setOpen] = useState(false);
  const short = `${AGE_META[age].label.split(" ")[0]} · ${LEVEL_META[level].short}`;
  return (
    <section aria-label="Profile" className="px-3 pt-4 print:hidden">
      {/* Phones: one button that opens the two selectors */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="profile-panel"
        onClick={() => setOpen((o) => !o)}
        className="glass mx-auto flex min-h-12 items-center gap-2 rounded-full px-5 font-semibold text-spruce-800 md:hidden"
      >
        <span className="sr-only">Change age group and support level. Showing </span>
        {short}
        <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      <div
        id="profile-panel"
        className={`glass mx-auto max-w-6xl flex-col gap-3 rounded-[2rem] px-5 py-4 max-md:mt-3 md:flex md:flex-row md:items-end md:gap-5 ${
          open ? "flex" : "hidden"
        }`}
      >
        <Segmented<AgeGroup>
          label="Age group"
          value={age}
          onChange={setAge}
          options={AGE_GROUPS.map((a) => ({
            value: a,
            title: AGE_META[a].label.split(" ")[0],
            sub: AGE_META[a].short,
          }))}
        />
        <Segmented<SupportLevel>
          label="DSM-5 support level"
          value={level}
          onChange={setLevel}
          options={SUPPORT_LEVELS.map((l) => ({
            value: l,
            title: LEVEL_META[l].short,
            sub: l === "level1" ? "Support" : l === "level2" ? "Substantial" : "Very substantial",
          }))}
        />
        <p className="text-sm text-ink-soft md:max-w-[16rem]" aria-live="polite">
          Showing: <strong className="text-ink">{profile.title}</strong>
          <span className="mt-0.5 block text-xs">{LEVEL_META[level].label}</span>
        </p>
      </div>
    </section>
  );
}
