"use client";

import { CardStrip, CardThumb, sayCard } from "@/components/PictureCard";
import { symbolForBlock } from "@/data/symbolPairs";
import { symbolById, symbolSrc } from "@/data/symbols";
import Link from "next/link";
import { useMemo, useState } from "react";
import { RoutinePlayer } from "./RoutinePlayer";
import { HeartHandshake, ShieldCheck, Timer } from "lucide-react";
import { DisciplinePill } from "@/components/ClinicalPills";
import {
  BulletList,
  Card,
  btnPrimary,
  btnSecondary,
  inputClass,
} from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { useIntake } from "@/lib/useIntake";
import {
  ALL_PROFILES,
  LEVEL_META,
  AGE_META,
  PILLAR_META,
  type ClinicalProfile,
  type RoutineBlock,
} from "@/data/clinicalMatrix";

function formatTime(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

function Blueprint({ profile }: { profile: ClinicalProfile }) {
  const cards = [
    {
      key: "speech",
      title: `${PILLAR_META.speech.emoji} ${PILLAR_META.speech.label}`,
      headline: profile.speech.headline,
      items: profile.speech.targets.slice(0, 3),
    },
    {
      key: "behavior",
      title: `${PILLAR_META.behavior.emoji} ${PILLAR_META.behavior.label}`,
      headline: profile.behavior.headline,
      items: profile.behavior.priorities,
    },
    {
      key: "sensory",
      title: `${PILLAR_META.sensory.emoji} ${PILLAR_META.sensory.label}`,
      headline: profile.sensory.headline,
      items: profile.sensory.seeking.slice(0, 3),
    },
    {
      key: "adl",
      title: `${PILLAR_META.adl.emoji} ${PILLAR_META.adl.label}`,
      headline: profile.adl.headline,
      items: profile.adl.skills.map((s) => `${s.name} (${s.steps.length} steps, backward chaining)`),
    },
    {
      key: "social",
      title: `${PILLAR_META.social.emoji} ${PILLAR_META.social.label}`,
      headline: profile.social.headline,
      items: profile.social.goals.slice(0, 3),
    },
  ];

  return (
    <section aria-labelledby="blueprint-h" className="space-y-6">
      <h2 id="blueprint-h" className="text-3xl font-semibold text-spruce-800">
        Clinical blueprint for {profile.title}
      </h2>
      <Card className="bg-calm-50">
        <p className="text-lg">{profile.summary}</p>
        <p className="mt-2 text-sm text-ink-soft">
          {LEVEL_META[profile.level].description}
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-3" aria-label="Executive summary">
        <Card className="flex flex-col gap-3 bg-wash">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-sm font-semibold text-spruce-800">
            <Timer aria-hidden className="h-4 w-4" /> Daily Home Dose
          </span>
          <p className="font-mono text-4xl font-semibold leading-tight text-spruce-800">
            ≈{profile.dose.structuredMinutesPerDay}
            <span className="ms-1 text-lg font-medium text-ink-soft">min/day</span>
          </p>
          <p className="text-sm text-ink-soft">
            Structured practice, plus embedded practice through the day. {profile.dose.weekly}
          </p>
          <p className="text-sm text-ink-soft">
            This is a fuller programme total. Today’s guided session (about 10 minutes) is a starting
            point that counts towards it. Agree the right amount with your child’s team.
          </p>
        </Card>
        <Card className="flex flex-col gap-3">
          <DisciplinePill discipline="speech" label="Primary Communication Focus" />
          <p className="text-lg font-semibold leading-snug text-spruce-800">{profile.speech.headline}</p>
          <p className="text-sm text-ink-soft">{profile.speech.targets[0]}</p>
        </Card>
        <Card className="flex flex-col gap-3">
          <DisciplinePill discipline="sensory" label="Sensory & Regulation Priority" />
          <p className="text-lg font-semibold leading-snug text-spruce-800">{profile.sensory.headline}</p>
          <p className="text-sm text-ink-soft">{profile.sensory.regulation[0]}</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-xl font-semibold text-sage-800">Daily home dose in detail</h3>
        <p className="mt-1 font-mono text-2xl font-semibold text-calm-700">{profile.dose.label}</p>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div>
            <h4 className="mb-2 font-semibold">How to split it</h4>
            <BulletList items={profile.dose.blocks} />
          </div>
          <div>
            <h4 className="mb-2 font-semibold">Weekly rhythm</h4>
            <p>{profile.dose.weekly}</p>
          </div>
          <div>
            <h4 className="mb-2 font-semibold">Embedded practice</h4>
            <p>{profile.dose.embedded}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          Typical ranges for planning only. Agree the real dose with your child’s BCBA, SLP and
          OT, and shorten sessions whenever your child is tired or unwell.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.key} className="flex flex-col">
            <h3 className="text-lg font-semibold text-sage-800">{card.title}</h3>
            <p className="mt-1 font-medium">{card.headline}</p>
            <BulletList items={card.items} className="mt-3 text-sm" />
            <Link
              href="/pillars"
              className="mt-auto inline-flex min-h-11 items-center pt-2 text-sm font-semibold text-calm-700 underline underline-offset-4"
            >
              Open the module
            </Link>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Routine({ profile, onStart }: { profile: ClinicalProfile; onStart: (block: RoutineBlock) => void }) {
  return (
    <section aria-labelledby="routine-h" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div>
          <h2 id="routine-h" className="text-2xl font-bold">
            Sample daily routine
          </h2>
          <p className="text-ink-soft">
            Time-anchored home routine for {profile.title}. Adjust times to your family’s day.
          </p>
        </div>
        <button type="button" className={btnSecondary} onClick={() => window.print()}>
          🖨️ Print visual schedule
        </button>
      </div>

      <CardStrip title="Morning and leaving cards" ids={["getting-dressed", "put-on-shoes", "pack-bag", "hold-hands", "car-ride"]} />

      {/* Screen version */}
      <ol className="space-y-3 print:hidden">
        {profile.routine.map((block) => (
          <li
            key={`${block.time}-${block.title}`}
            className="grid grid-cols-[5.5rem_1fr] gap-4 rounded-2xl border border-line bg-paper p-4 sm:grid-cols-[6.5rem_1fr_auto]"
          >
            <div className="text-lg font-bold text-calm-700">{formatTime(block.time)}</div>
            <div>
              <h3 className="text-lg font-semibold">{block.title}</h3>
              <p className="text-ink-soft">{block.detail}</p>
              <CardThumb id={symbolForBlock(block.title, block.pillar)} className="mt-2" />
              {/* School and programme blocks are not run at home. */}
              {block.minutes < 180 ? (
                <button
                  type="button"
                  className={`${btnSecondary} mt-2`}
                  aria-label={`Start ${block.title}`}
                  onClick={() => onStart(block)}
                >
                  Start
                </button>
              ) : null}
            </div>
            <div className="col-span-2 flex items-center gap-2 text-sm text-ink-soft sm:col-span-1">
              <span aria-hidden>{PILLAR_META[block.pillar].emoji}</span>
              <span>{PILLAR_META[block.pillar].label}</span>
              <span aria-hidden>·</span>
              <span>{block.minutes >= 180 ? "School / programme" : `${block.minutes} min`}</span>
            </div>
          </li>
        ))}
      </ol>

      {/* Print version: large, simple visual cards */}
      <div className="hidden print:block">
        <h2 className="mb-1 text-2xl font-bold">My day</h2>
        <p className="mb-4 text-sm">{profile.title}</p>
        <ol className="grid grid-cols-2 gap-3">
          {profile.routine.map((block) => (
            <li
              key={`p-${block.time}-${block.title}`}
              className="avoid-break rounded-xl border-2 border-black p-4 text-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local card */}
              <img src={symbolSrc(symbolForBlock(block.title, block.pillar))} alt="" className="mx-auto h-24 w-24 rounded-xl" />
              <div className="mt-1 text-xl font-bold">{block.title}</div>
              <div className="text-base">{formatTime(block.time)}</div>
              <div className="mt-2 text-2xl" aria-hidden>
                ☐
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function searchText(p: ClinicalProfile): string {
  return [
    p.title,
    AGE_META[p.age].range,
    LEVEL_META[p.level].label,
    p.summary,
    p.dose.label,
    p.speech.headline,
    ...p.speech.targets,
    ...p.speech.aac,
    p.behavior.headline,
    ...p.behavior.priorities,
    p.sensory.headline,
    p.adl.headline,
    ...p.adl.skills.map((s) => s.name),
    p.social.headline,
  ]
    .join(" ")
    .toLowerCase();
}

function Matrix() {
  const { profile: current, setBoth } = useProfile();
  const [query, setQuery] = useState("");
  const index = useMemo(() => ALL_PROFILES.map((p) => ({ p, text: searchText(p) })), []);
  const rows = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter(({ text }) => terms.every((t) => text.includes(t))).map(({ p }) => p);
  }, [index, query]);

  return (
    <section aria-labelledby="matrix-h" className="min-w-0 max-w-full space-y-4 print:hidden">
      <div>
        <h2 id="matrix-h" className="text-2xl font-bold">
          Comparison matrix: all 9 profiles
        </h2>
        <p className="text-ink-soft">
          Search across ages, levels, goals, AAC options and daily-living skills. Select “Use this
          profile” to switch the whole portal.
        </p>
      </div>
      <div className="max-w-xl">
        <label htmlFor="matrix-search" className="mb-1 block font-semibold">
          Search the matrix
        </label>
        <input
          id="matrix-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. PECS, toileting, anxiety, SGD, level 3"
          className={inputClass}
        />
        <p className="mt-1 text-sm text-ink-soft" aria-live="polite">
          {rows.length} of {ALL_PROFILES.length} profiles shown
        </p>
      </div>

      {rows.length === 0 ? (
        <Card>
          <p>No profiles match. Try a shorter or different search term.</p>
        </Card>
      ) : (
        <>
        <ul className="space-y-3 md:hidden">
          {rows.map((p) => {
            const isCurrent = p.key === current.key;
            return (
              <li key={p.key} className={`rounded-2xl border border-line p-4 ${isCurrent ? "bg-calm-50" : "bg-paper"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{AGE_META[p.age].label}</span>
                  <span className="text-xs text-ink-soft">{AGE_META[p.age].short}</span>
                  <span className="text-sm">{LEVEL_META[p.level].short}</span>
                  {isCurrent ? (
                    <span className="rounded-full bg-calm-700 px-2 py-0.5 text-xs font-semibold text-white">Current</span>
                  ) : null}
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  {[
                    ["Daily dose", p.dose.label],
                    ["Speech & AAC", p.speech.headline],
                    ["Behavior", p.behavior.headline],
                    ["Sensory & OT", p.sensory.headline],
                    ["Daily living", p.adl.headline],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-semibold text-sage-800">{k}</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => setBoth(p.age, p.level)}
                  className="mt-3 min-h-11 w-full rounded-lg border border-sage-300 px-3 font-semibold text-sage-800 hover:bg-sage-50 disabled:opacity-50"
                >
                  {isCurrent ? "In use" : "Use this profile"}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="relative hidden overflow-x-auto rounded-2xl border border-line bg-paper md:block">
          <table className="min-w-[60rem] w-full border-collapse text-start text-sm">
            <caption className="sr-only">
              Comparison of dose, speech, behavior, sensory and daily-living focus for each age and
              support level
            </caption>
            <thead className="bg-sage-100 text-sage-800">
              <tr>
                {["Profile", "Daily dose", "Speech & AAC", "Behavior", "Sensory & OT", "Daily living", ""].map(
                  (h, i) => (
                    <th key={i} scope="col" className="px-4 py-3 font-semibold">
                      {h || <span className="sr-only">Action</span>}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const isCurrent = p.key === current.key;
                return (
                  <tr
                    key={p.key}
                    className={`border-t border-line align-top ${isCurrent ? "bg-calm-50" : ""}`}
                  >
                    <th scope="row" className="px-4 py-3 font-semibold">
                      <div>{AGE_META[p.age].label}</div>
                      <div className="text-xs font-normal text-ink-soft">{AGE_META[p.age].short}</div>
                      <div className="mt-1">{LEVEL_META[p.level].short}</div>
                      {isCurrent ? (
                        <span className="mt-1 inline-block rounded-full bg-calm-700 px-2 py-0.5 text-xs font-semibold text-white">
                          Current
                        </span>
                      ) : null}
                    </th>
                    <td className="px-4 py-3">{p.dose.label}</td>
                    <td className="px-4 py-3">{p.speech.headline}</td>
                    <td className="px-4 py-3">{p.behavior.headline}</td>
                    <td className="px-4 py-3">{p.sensory.headline}</td>
                    <td className="px-4 py-3">{p.adl.headline}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => setBoth(p.age, p.level)}
                        className="min-h-11 whitespace-nowrap rounded-lg border border-sage-300 px-3 font-semibold text-sage-800 hover:bg-sage-50 disabled:opacity-50"
                      >
                        {isCurrent ? "In use" : "Use this profile"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </section>
  );
}

export function HomeView() {
  const { profile } = useProfile();
  const { intake } = useIntake();
  const [running, setRunning] = useState<RoutineBlock | null>(null);
  if (running) return <RoutinePlayer block={running} onClose={() => setRunning(null)} />;
  return (
    <div className="space-y-14">
      <section
        aria-labelledby="hero-h"
        className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] print:hidden [&>*]:min-w-0"
      >
        <div>
          <p className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-sm font-medium text-spruce-700">
            <HeartHandshake aria-hidden className="h-4 w-4" />
            Welcome, and take your time
          </p>
          <h1 id="hero-h" className="mt-5 bg-gradient-to-b from-spruce-800 to-sage-600 bg-clip-text text-5xl font-semibold leading-[1.05] text-transparent sm:text-6xl">
            NextStep
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
            Evidence-informed home support that draws on BCBA, SLP and OT approaches,
            tailored to your child’s age group and DSM-5 support level. Autism is a lifelong
            neurodevelopmental difference: these tools build skills, communication access and
            comfort, and do not aim to cure it. Pick a profile above and every page adapts.
          </p>
          {/* One clear next step: set up first, then the daily practice */}
          <div className="mt-8">
            <Link href={intake ? "/today" : "/start"} className={btnPrimary}>
              {intake ? "Open today’s practice" : "Start the 3-minute setup"}
            </Link>
            {intake ? null : (
              <p className="mt-2 text-sm text-ink-soft">Private: your answers stay on this device.</p>
            )}
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Created by Dr. T. Akhtar, physician (MBBS, MRCP(UK)).{" "}
            <Link href="/about" className="font-semibold text-spruce-700 underline underline-offset-4">
              About and review status
            </Link>
          </p>
          <p className="mt-5 text-sm text-ink-soft">
            Considering a new therapy or provider?{" "}
            <Link href="/safety" className="inline-flex min-h-11 items-center font-semibold text-spruce-700 underline underline-offset-4">
              Use the safety checklist first
            </Link>
          </p>
        </div>
        <div className="glass rounded-[2rem] p-5 sm:p-6">
          <h2 className="font-serif text-xl font-semibold text-spruce-800">Visual routine &amp; communication board</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["brush-teeth", "quiet-break", "play-toys", "snack-water"].map((id) => {
              const sym = symbolById(id);
              return sym ? (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => sayCard(id)}
                    className="flex w-full flex-col items-center gap-1 rounded-2xl border border-white/80 bg-white/70 p-2 pb-3 shadow-card transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- small local card, saved for offline use */}
                    <img src={sym.src} alt={`${sym.alt}. Tap to hear it.`} width={96} height={96} className="h-24 w-24 rounded-xl" />
                    <span className="text-sm font-semibold text-spruce-800">{sym.label}</span>
                  </button>
                </li>
              ) : null;
            })}
          </ul>
          <div className="mt-4 overflow-hidden rounded-2xl border border-white/80 bg-white/55 p-4">
            <p className="text-sm font-semibold text-spruce-800">Visual first–then board</p>
            <div className="mt-2 flex items-center gap-3">
              <CardThumb id="play-toys" className="!h-16 !w-16" />
              <span aria-hidden className="text-2xl text-sage-500">→</span>
              <CardThumb id="wash-hands" className="!h-16 !w-16" />
              <span className="ms-auto text-sm text-ink-soft">First play, then wash hands</span>
            </div>
          </div>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-1.5 text-sm font-semibold text-spruce-800">
            <ShieldCheck aria-hidden className="h-5 w-5 text-spruce-700" />
            Parent-Mediated · Evidence-Tiered · Neurodiversity-Affirming
          </p>
        </div>
      </section>
      <div className="print:hidden">
        <Blueprint profile={profile} />
      </div>
      <Routine profile={profile} onStart={setRunning} />
      <Matrix />
    </div>
  );
}
