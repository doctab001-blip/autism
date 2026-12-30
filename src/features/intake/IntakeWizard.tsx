"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon3D } from "@/components/Icon3D";
import { usePathState } from "@/features/path/usePathState";
import { gameForDay, GAME_MINUTES } from "@/data/games";
import { FEEL_STEADY, PRACTICES } from "@/data/paths";
import { Card, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { LEVEL_META, type SupportLevel } from "@/data/clinicalMatrix";
import {
  AGE_BANDS,
  toAgeBand,
  ANSWER_OPTIONS,
  BAND_NOTE,
  COMM_STYLES,
  CONCERNS,
  DISCLAIMER,
  DOMAIN_LABEL,
  MAX_CONCERNS,
  QUESTIONS,
  scoreIntake,
  type Answer,
  type ConcernId,
  type StoredIntake,
} from "@/data/intake";
import { useIntake } from "@/lib/useIntake";

/** One screen per step, so there is only ever one thing to answer. */
const QUICK_STEPS = ["name", "band", "comm", "concerns", "result"];
/** The longer route adds the questions that suggest a support level. */
const FULL_STEPS = ["name", "band", "comm", "concerns", ...QUESTIONS.map((q) => q.id), "extras", "result"];

const DEFAULTS: StoredIntake = {
  nickname: "",
  band: "early",
  comm: "emerging",
  answers: {},
  concerns: [],
  therapies: "",
  constraints: "",
  triggers: "",
  level: "level1",
  completedAt: "",
};

/** A big tappable answer. */
function Choice({
  selected,
  disabled,
  onClick,
  title,
  hint,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`block min-h-14 w-full rounded-2xl border p-4 text-start transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
        selected ? "border-spruce-700 bg-sage-100" : "border-line bg-paper hover:border-sage-500"
      }`}
    >
      <span className="block text-lg font-semibold text-spruce-800">{title}</span>
      {hint ? <span className="block text-sm text-ink-soft">{hint}</span> : null}
    </button>
  );
}

function Disclaimer() {
  return (
    <div
      role="note"
      className="rounded-2xl border border-clay-100 bg-clay-50 p-4 text-base text-clay-700"
    >
      <p className="font-semibold">Not a diagnosis</p>
      <p className="mt-1">{DISCLAIMER}</p>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-base font-semibold text-spruce-800">{label}</span>
      {hint ? <span className="block text-sm text-ink-soft">{hint}</span> : null}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

export function IntakeWizard() {
  const router = useRouter();
  const { setBoth } = useProfile();
  const { intake, saveIntake } = useIntake();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Partial<StoredIntake>>({});
  const [detailed, setDetailed] = useState(false);
  const [levelChoice, setLevelChoice] = useState<SupportLevel | null>(null);
  const { start } = usePathState();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Saved answers show first so a parent can edit them; unsaved edits sit on top.
  const data: StoredIntake = useMemo(
    () => ({ ...DEFAULTS, ...(intake ?? {}), ...draft, answers: { ...(intake?.answers ?? {}), ...(draft.answers ?? {}) } }),
    [intake, draft],
  );

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const result = useMemo(() => scoreIntake(data.answers), [data.answers]);
  const answered = Object.keys(data.answers).length > 0;
  // With no answers there is no estimate, so the parent picks the level (or keeps the one saved before).
  const level = levelChoice ?? (answered ? result.overall : (intake?.level ?? null));
  const STEPS = detailed ? FULL_STEPS : QUICK_STEPS;

  const set = <K extends keyof StoredIntake>(key: K, value: StoredIntake[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const setAnswer = (id: string, value: Answer) =>
    setDraft((d) => ({ ...d, answers: { ...(d.answers ?? {}), [id]: value } }));
  const toggleConcern = (id: ConcernId) => {
    const has = data.concerns.includes(id);
    if (!has && data.concerns.length >= MAX_CONCERNS) return;
    set("concerns", has ? data.concerns.filter((c) => c !== id) : [...data.concerns, id]);
  };

  const band = AGE_BANDS.find((b) => b.id === toAgeBand(data.band)) ?? AGE_BANDS[0];
  const id = STEPS[step];
  const q = QUESTIONS.find((x) => x.id === id);
  const next = () => setStep((n) => Math.min(n + 1, STEPS.length - 1));
  const first = PRACTICES[FEEL_STEADY.days[0].core[0]];
  const game = gameForDay(1, data.concerns, band.id);

  function finish() {
    if (!level) return;
    saveIntake({ ...data, band: band.id, nickname: data.nickname.trim(), level, completedAt: new Date().toISOString() });
    setBoth(band.id, level);
    start();
    router.push("/today");
  }

  const title =
    q?.text ??
    {
      name: "What should we call your child?",
      band: "How old is your child?",
      comm: "How does your child mostly communicate?",
      concerns: `What would help most? Choose 1 to ${MAX_CONCERNS}.`,
      extras: "Anything else we should know?",
      result: "Your plan is ready",
    }[id];

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="sr-only">Set up your child’s home plan</h1>
      <progress
        className="h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-[#244b8a] [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-[#244b8a]"
        max={STEPS.length}
        value={step + 1}
        aria-label={`Step ${step + 1} of ${STEPS.length}`}
      />
      <Card className="mt-4">
        {q ? (
          <p className="text-sm font-semibold text-calm-700">
            {DOMAIN_LABEL[q.domain]} · last month, compared with children the same age
          </p>
        ) : null}
        <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl font-semibold text-spruce-800 outline-none">
          {title}
        </h2>

        <div className="mt-5 space-y-3">
          {id === "name" ? (
            <Field label="First name or nickname" hint="Optional. Stays on this device.">
              <input
                className={inputClass}
                value={data.nickname}
                maxLength={30}
                autoComplete="off"
                onChange={(e) => set("nickname", e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && next()}
              />
            </Field>
          ) : null}

          {id === "band"
            ? AGE_BANDS.map((b) => (
                <Choice
                  key={b.id}
                  selected={band.id === b.id}
                  onClick={() => {
                    set("band", b.id);
                    next();
                  }}
                  title={b.label}
                  hint={b.range}
                />
              ))
            : null}

          {id === "comm"
            ? COMM_STYLES.map((c) => (
                <Choice
                  key={c.id}
                  selected={data.comm === c.id}
                  onClick={() => {
                    set("comm", c.id);
                    next();
                  }}
                  title={c.label}
                  hint={c.hint}
                />
              ))
            : null}

          {q
            ? ANSWER_OPTIONS.map((o) => (
                <Choice
                  key={`${q.id}-${o.value}`}
                  selected={data.answers[q.id] === o.value}
                  onClick={() => {
                    setAnswer(q.id, o.value);
                    next();
                  }}
                  title={o.label}
                />
              ))
            : null}

          {id === "concerns"
            ? CONCERNS.map((c) => (
                <Choice
                  key={c.id}
                  selected={data.concerns.includes(c.id)}
                  disabled={!data.concerns.includes(c.id) && data.concerns.length >= MAX_CONCERNS}
                  onClick={() => toggleConcern(c.id)}
                  title={`${data.concerns.includes(c.id) ? "✓ " : ""}${c.label}`}
                  hint={c.hint}
                />
              ))
            : null}

          {id === "extras" ? (
            <>
              <p className="text-ink-soft">All optional. Skip if you like.</p>
              <Field label="Current therapies or supports" hint="For example speech therapy once a week">
                <textarea className={inputClass} rows={2} maxLength={300} value={data.therapies} onChange={(e) => set("therapies", e.target.value)} />
              </Field>
              <Field label="Home or time limits" hint="For example small flat, two other children, evenings only">
                <textarea className={inputClass} rows={2} maxLength={300} value={data.constraints} onChange={(e) => set("constraints", e.target.value)} />
              </Field>
              <Field label="Known triggers" hint="For example hand dryers, supermarket, leaving the park">
                <textarea className={inputClass} rows={2} maxLength={300} value={data.triggers} onChange={(e) => set("triggers", e.target.value)} />
              </Field>
            </>
          ) : null}

          {id === "result" ? (
            <div className="space-y-5">
              <ul className="space-y-3">
                {[
                  { icon: first.icon, label: "Day 1 exercise", title: first.title, mins: first.minutes },
                  { icon: game.icon, label: "Day 1 movement game", title: game.title, mins: GAME_MINUTES },
                ].map((p) => (
                  <li key={p.label} className="flex items-center gap-3 rounded-2xl border border-line bg-canvas p-3">
                    <Icon3D name={p.icon} size={56} />
                    <div>
                      <p className="text-sm font-semibold text-calm-700">
                        {p.label} · {p.mins} min
                      </p>
                      <p className="font-bold">{p.title}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {answered ? (
                <>
                  <ul className="space-y-1" aria-label="Approximate estimate for each area">
                    {[result.social, result.behavior].map((d) => (
                      <li key={d.domain}>
                        {DOMAIN_LABEL[d.domain]}:{" "}
                        <strong>{d.score === null ? "not enough answers" : `rough home-support guide (around ${LEVEL_META[d.level].short} pattern)`}</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm text-ink-soft">
                    Not a diagnosis. Based only on your answers today. Share with a paediatrician or specialist.
                  </p>
                  <p>
                    For home planning, the closest fit is around a <strong>{LEVEL_META[result.overall].short}</strong> pattern
                    {data.nickname.trim() ? ` for ${data.nickname.trim()}` : ""}, {band.label.toLowerCase()}. {BAND_NOTE}
                  </p>
                </>
              ) : (
                <p className="text-lg">
                  How much support does {data.nickname.trim() || "your child"} need day to day? Choose the closest level.
                  You can change it at any time.
                </p>
              )}
              {!detailed ? (
                <button
                  type="button"
                  className={btnSecondary}
                  onClick={() => {
                    setDetailed(true);
                    setStep(FULL_STEPS.indexOf(QUESTIONS[0].id));
                  }}
                >
                  Not sure? Answer {QUESTIONS.length} questions
                </button>
              ) : null}
              {answered && result.lowConfidence ? (
                <p className="rounded-xl bg-sage-50 p-3 text-spruce-800">
                  Several answers were missing or “not sure”, so choose the level that feels closest.
                </p>
              ) : null}
              <div role="group" aria-label="Level to use (you know your child best)" className="grid gap-2 sm:grid-cols-3">
                {(["level1", "level2", "level3"] as SupportLevel[]).map((l) => (
                  <Choice
                    key={l}
                    selected={level === l}
                    onClick={() => setLevelChoice(l)}
                    title={LEVEL_META[l].short}
                    hint={LEVEL_META[l].label.split("— ")[1]}
                  />
                ))}
              </div>
              <Disclaimer />
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-3">
          {step > 0 ? (
            <button type="button" className={btnSecondary} onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : (
            <Link href="/" className={btnSecondary}>
              Back to home
            </Link>
          )}
          {id === "result" ? (
            <button type="button" className={btnPrimary} disabled={!level} onClick={finish}>
              Start day 1
            </button>
          ) : id === "name" || id === "extras" || id === "concerns" || (q && data.answers[q.id] !== undefined) ? (
            <button
              type="button"
              className={btnPrimary}
              disabled={id === "concerns" && data.concerns.length < 1}
              onClick={next}
            >
              Next
            </button>
          ) : null}
        </div>
        {q && q.id === QUESTIONS[0].id ? <p className="mt-4 text-sm text-ink-soft">{DISCLAIMER}</p> : null}
      </Card>
    </div>
  );
}
