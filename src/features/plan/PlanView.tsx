"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CalmTimer } from "@/components/CalmTimer";
import { Card, PageTitle, btnPrimary, btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { AGE_META, LEVEL_META } from "@/data/clinicalMatrix";
import { AGE_BANDS, COMM_STYLES, DISCLAIMER, toAgeBand } from "@/data/intake";
import { symbolFor } from "@/data/planSymbols";
import { useBoardPrefs } from "@/features/activity/useBoardPrefs";
import { say } from "@/lib/media";
import { useIntake } from "@/lib/useIntake";
import { CHECKPOINTS, buildPlan } from "./buildPlan";

function Symbol({ text, size = 64 }: { text: string; size?: number }) {
  const sym = symbolFor(text);
  return (
    // Small local picture shipped with the app, shown next to its own text label.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={sym.src} alt="" width={size} height={size} className="shrink-0 rounded-2xl" />
  );
}

function formatTime(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function PlanView() {
  const { profile } = useProfile();
  const { intake } = useIntake();
  const { sound } = useBoardPrefs(undefined);
  const goals = useMemo(() => buildPlan(profile, intake?.concerns ?? []), [profile, intake]);
  const name = intake?.nickname.trim();
  const band = AGE_BANDS.find((b) => b.id === toAgeBand(intake?.band));
  const comm = COMM_STYLES.find((c) => c.id === intake?.comm);
  const usesAac = intake?.comm === "nonspeaking" || intake?.comm === "emerging";

  return (
    <div className="space-y-10">
      <PageTitle eyebrow="Home plan" title={name ? `${name}’s home plan` : "Your home plan"} icon="plan">
        <p>
          Short steps for each day, matched to {profile.title}. These are suggestions to try, not promises. Every
          child is different.
        </p>
      </PageTitle>

      <Card className="print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-lg text-ink">
              <strong className="text-spruce-800">{LEVEL_META[profile.level].short}</strong> plan for{" "}
              {band ? `${band.label.toLowerCase()} (${band.range})` : AGE_META[profile.age].label.toLowerCase()}
              {comm ? `, communicating mostly with ${comm.label.toLowerCase()}` : ""}.
            </p>
            <p className="mt-2 max-w-2xl text-base text-ink-soft" role="note">
              {DISCLAIMER}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 print:hidden">
            <Link href="/start" className={btnSecondary}>
              {intake ? "Edit setup" : "Personalise this plan"}
            </Link>
            <button type="button" className={btnSecondary} onClick={() => window.print()}>
              Print
            </button>
          </div>
        </div>
      </Card>

      {goals.length === 0 ? (
        <Card>
          <h2 className="text-2xl font-semibold text-spruce-800">Choose your top priorities</h2>
          <p className="mt-2 text-lg text-ink-soft">
            A 3-minute setup picks the goals that matter most to you and puts them here. Until then, the daily routine
            below follows your selected profile.
          </p>
          <Link href="/start" className={`${btnPrimary} mt-4`}>
            Start setup
          </Link>
        </Card>
      ) : (
        <section aria-labelledby="goals-h">
          <h2 id="goals-h" className="text-3xl font-semibold text-spruce-800">
            Your priority goals
          </h2>
          <ul className="mt-5 grid gap-5 lg:grid-cols-2">
            {goals.map((goal) => (
              <Card as="li" key={goal.id} className="flex flex-col">
                <div className="flex items-center gap-4">
                  <Symbol text={goal.symbolText} />
                  <h3 className="text-2xl font-semibold text-spruce-800">{goal.title}</h3>
                </div>
                <p className="mt-3 text-base font-medium text-spruce-700">{goal.aim}</p>
                <ol className="mt-4 space-y-3">
                  {goal.steps.map((step, i) => (
                    <li key={i} className="flex gap-3 text-base text-ink">
                      <span
                        aria-hidden
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-spruce-700 text-sm font-semibold text-white"
                      >
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                {goal.firstSign ? (
                  <p className="mt-4 rounded-xl bg-sage-50 p-3 text-base text-spruce-800">
                    <strong>What you might notice first:</strong> {goal.firstSign}
                  </p>
                ) : null}
                {goal.note ? <p className="mt-3 text-sm text-ink-soft">{goal.note}</p> : null}
                <div className="mt-auto flex flex-wrap gap-2 pt-5 print:hidden">
                  {goal.links.map((l) => (
                    <Link key={l.href} href={l.href} className={btnSecondary}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </Card>
            ))}
          </ul>
        </section>
      )}

      {usesAac ? (
        <Card>
          <div className="flex items-center gap-4">
            <Symbol text="help request" />
            <h2 className="text-2xl font-semibold text-spruce-800">Giving your child a voice</h2>
          </div>
          <p className="mt-3 text-base text-ink-soft">
            Any way of communicating counts: words, signs, pictures, a device, gaze or leading you to what they want.
            Using pictures or a device does not stop speech from developing.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-base text-ink">
            {profile.speech.aac.slice(0, 2).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Card>
      ) : null}

      <section aria-labelledby="routine-h">
        <h2 id="routine-h" className="text-3xl font-semibold text-spruce-800">
          A day that works
        </h2>
        <p className="mt-2 max-w-3xl text-lg text-ink-soft">
          Use the times as a guide, and move things to fit your day.
        </p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {profile.routine.map((block, i) => (
            <Card as="li" key={`${block.time}-${block.title}`} className="flex gap-4">
              <Symbol text={`${block.title} ${block.detail}`} size={72} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-spruce-700">
                  Step {i + 1} · {formatTime(block.time)} · {block.minutes} min
                </p>
                <h3 className="mt-1 text-xl font-semibold text-spruce-800">{block.title}</h3>
                <p className="mt-1 text-base text-ink-soft">{block.detail}</p>
                <div className="mt-2 print:hidden">
                  <button type="button" className={btnSecondary} onClick={() => say(block.title)}>
                    <span aria-hidden>🔊</span> Read aloud
                  </button>
                  {block.minutes <= 30 ? (
                    <details className="mt-1">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
                        Timer ({block.minutes} min)
                      </summary>
                      <CalmTimer minutes={block.minutes} sound={sound} />
                    </details>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </ol>
      </section>

      <section aria-labelledby="check-h">
        <h2 id="check-h" className="text-3xl font-semibold text-spruce-800">
          Suggested check-ins along the way
        </h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {CHECKPOINTS.map((c) => (
            <Card as="li" key={c.weeks}>
              <p className="text-sm font-semibold text-spruce-700">{c.weeks}</p>
              <h3 className="mt-1 text-xl font-semibold text-spruce-800">{c.title}</h3>
              <p className="mt-2 text-base text-ink-soft">{c.text}</p>
            </Card>
          ))}
        </ol>
        <p className="mt-4 text-base text-ink-soft">
          Progress is often uneven. A hard week does not mean the plan has failed. Go back to an easier step and try
          again.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Link href="/board" className={btnPrimary}>
          Open the First–Then board
        </Link>
        <Link href="/tracker" className={btnSecondary}>
          Log something in the tracker
        </Link>
        <Link href="/safety" className={btnSecondary}>
          Review safety and red flags
        </Link>
      </div>
    </div>
  );
}
