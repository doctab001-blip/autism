"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Card, PageTitle, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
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
  type AgeBand,
  type CommStyle,
  type ConcernId,
  type Domain,
  type StoredIntake,
} from "@/data/intake";
import { useIntake } from "@/lib/useIntake";

const STEPS = ["About your child", "Support check", "Priorities", "Your result"] as const;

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

/** Native radio styled as a card. The input stays focusable and visible on focus. */
function ChoiceCard({
  type,
  name,
  checked,
  disabled,
  onChange,
  title,
  hint,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <label
      className={`relative flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-spruce-700 ${
        checked ? "border-spruce-700 bg-sage-100" : "border-line bg-paper hover:border-sage-500"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <input
        type={type}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="mt-1 h-5 w-5 shrink-0 accent-[#1e4d3b]"
      />
      <span>
        <span className="block text-base font-semibold text-spruce-800">{title}</span>
        {hint ? <span className="block text-sm text-ink-soft">{hint}</span> : null}
      </span>
    </label>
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
  const [levelChoice, setLevelChoice] = useState<SupportLevel | null>(null);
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
  const answeredAll = QUESTIONS.every((q) => data.answers[q.id] !== undefined);
  const level = levelChoice ?? result.overall;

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
  const canNext = step === 0 ? true : step === 1 ? answeredAll : step === 2 ? data.concerns.length >= 1 : true;

  function finish() {
    saveIntake({ ...data, band: band.id, nickname: data.nickname.trim(), level, completedAt: new Date().toISOString() });
    setBoth(band.id, level);
    router.push("/today");
  }

  return (
    <div>
      <PageTitle eyebrow="About 3 minutes" title="Set up your child’s home plan" icon="choose-two">
        <p>
          Your answers stay on this device. Nothing is sent anywhere, and you can change or erase them at any time.
        </p>
      </PageTitle>

      <nav aria-label="Progress" className="mb-6">
        <ol className="flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                i === step ? "bg-spruce-700 text-white" : i < step ? "bg-sage-100 text-spruce-800" : "border border-line text-ink-soft"
              }`}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>
      </nav>

      <Card>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold text-spruce-800 outline-none">
          {STEPS[step]}
        </h2>

        {step === 0 ? (
          <div className="mt-5 space-y-6">
            <Field label="First name or nickname" hint="Optional. Used only to personalise this plan on your device.">
              <input
                className={inputClass}
                value={data.nickname}
                maxLength={30}
                autoComplete="off"
                onChange={(e) => set("nickname", e.target.value)}
              />
            </Field>
            <fieldset>
              <legend className="text-base font-semibold text-spruce-800">Age group</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {AGE_BANDS.map((b) => (
                  <ChoiceCard
                    key={b.id}
                    type="radio"
                    name="band"
                    checked={band.id === b.id}
                    onChange={() => set("band", b.id as AgeBand)}
                    title={b.label}
                    hint={b.range}
                  />
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-base font-semibold text-spruce-800">How does your child mostly communicate?</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {COMM_STYLES.map((c) => (
                  <ChoiceCard
                    key={c.id}
                    type="radio"
                    name="comm"
                    checked={data.comm === c.id}
                    onChange={() => set("comm", c.id as CommStyle)}
                    title={c.label}
                    hint={c.hint}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-5 space-y-6">
            <Disclaimer />
            <p className="text-base text-ink-soft">
              Think about the last month and about children of the same age. Choose the answer that fits best. “Not
              sure” is fine.
            </p>
            {(["social", "behavior"] as Domain[]).map((domain) => (
              <section key={domain} aria-labelledby={`dom-${domain}`}>
                <h3 id={`dom-${domain}`} className="text-xl font-semibold text-spruce-800">
                  {DOMAIN_LABEL[domain]}
                </h3>
                <div className="mt-3 space-y-4">
                  {QUESTIONS.filter((q) => q.domain === domain).map((q) => (
                    <fieldset key={q.id} className="rounded-2xl border border-line p-4">
                      <legend className="px-1 text-base font-medium text-ink">{q.text}</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ANSWER_OPTIONS.map((o) => (
                          <label
                            key={String(o.value)}
                            className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border px-4 text-base has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-spruce-700 ${
                              data.answers[q.id] === o.value
                                ? "border-spruce-700 bg-sage-100 font-semibold text-spruce-800"
                                : "border-line bg-paper text-ink-soft hover:border-sage-500"
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={data.answers[q.id] === o.value}
                              onChange={() => setAnswer(q.id, o.value)}
                              className="h-4 w-4 accent-[#1e4d3b]"
                            />
                            {o.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              </section>
            ))}
            <p className="text-sm text-ink-soft" role="status">
              {QUESTIONS.filter((q) => data.answers[q.id] !== undefined).length} of {QUESTIONS.length} answered
            </p>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-5 space-y-6">
            <fieldset>
              <legend className="text-base font-semibold text-spruce-800">
                What would help most right now? Choose 1 to {MAX_CONCERNS}.
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {CONCERNS.map((c) => (
                  <ChoiceCard
                    key={c.id}
                    type="checkbox"
                    name="concerns"
                    checked={data.concerns.includes(c.id)}
                    disabled={!data.concerns.includes(c.id) && data.concerns.length >= MAX_CONCERNS}
                    onChange={() => toggleConcern(c.id)}
                    title={c.label}
                    hint={c.hint}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-ink-soft" role="status">
                {data.concerns.length} of {MAX_CONCERNS} chosen
              </p>
            </fieldset>
            <Field label="Current therapies or supports (optional)" hint="For example speech therapy once a week">
              <textarea className={inputClass} rows={2} maxLength={300} value={data.therapies} onChange={(e) => set("therapies", e.target.value)} />
            </Field>
            <Field label="Home or time limits (optional)" hint="For example small flat, two other children, evenings only">
              <textarea className={inputClass} rows={2} maxLength={300} value={data.constraints} onChange={(e) => set("constraints", e.target.value)} />
            </Field>
            <Field label="Known triggers (optional)" hint="For example hand dryers, supermarket, leaving the park">
              <textarea className={inputClass} rows={2} maxLength={300} value={data.triggers} onChange={(e) => set("triggers", e.target.value)} />
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="mt-5 space-y-6">
            <Disclaimer />
            <div>
              <p className="text-lg text-ink">
                Based on your answers, the closest plan is{" "}
                <strong className="text-spruce-800">{LEVEL_META[result.overall].short}</strong>
                {data.nickname.trim() ? ` for ${data.nickname.trim()}` : ""} in the {band.label.toLowerCase()} age group.
              </p>
              <ul className="mt-3 space-y-1 text-base text-ink-soft">
                {(["social", "behavior"] as Domain[]).map((d) => {
                  const r = result[d];
                  return (
                    <li key={d}>
                      {DOMAIN_LABEL[d]}: <strong className="text-ink">{LEVEL_META[r.level].short}</strong>
                      {r.score === null ? " (no answers)" : ` (${r.answered} of ${r.total} answered)`}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-sm text-ink-soft">
                The higher of the two areas sets the plan. {BAND_NOTE}
              </p>
              {result.lowConfidence ? (
                <p className="mt-3 rounded-xl bg-sage-50 p-3 text-base text-spruce-800">
                  Several answers were “not sure”, so this estimate is less reliable. Choose the level that feels closest
                  below.
                </p>
              ) : null}
            </div>
            <fieldset>
              <legend className="text-base font-semibold text-spruce-800">
                Use this level for the plan (you know your child best)
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {(["level1", "level2", "level3"] as SupportLevel[]).map((l) => (
                  <ChoiceCard
                    key={l}
                    type="radio"
                    name="level"
                    checked={level === l}
                    onChange={() => setLevelChoice(l)}
                    title={LEVEL_META[l].short}
                    hint={LEVEL_META[l].label.split("— ")[1]}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-3">
            {step > 0 ? (
              <button type="button" className={btnSecondary} onClick={() => setStep(step - 1)}>
                Back
              </button>
            ) : (
              <Link href="/" className={btnSecondary}>
                Skip for now
              </Link>
            )}
          </div>
          {step < STEPS.length - 1 ? (
            <button type="button" className={btnPrimary} disabled={!canNext} onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className={btnPrimary} onClick={finish}>
              Save and start today
            </button>
          )}
        </div>
        {!canNext ? (
          <p className="mt-3 text-sm text-ink-soft" role="status">
            {step === 1 ? "Answer every question to continue. “Not sure” counts." : "Choose at least one priority to continue."}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
