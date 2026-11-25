import {
  Compass,
  Feather,
  HeartHandshake,
  MessageCircle,
  Hand,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

/** Classified clinical pill system: colour + icon + label, never colour alone. */

export type Discipline = "behavior" | "speech" | "sensory" | "social";

const DISCIPLINE: Record<
  Discipline,
  { label: string; Icon: LucideIcon; cls: string; accent: string }
> = {
  behavior: {
    label: "ABA & Positive Behavior",
    Icon: Compass,
    cls: "bg-slate-100 text-slate-800 border-slate-200",
    accent: "border-l-slate-500",
  },
  speech: {
    label: "Speech & AAC",
    Icon: MessageCircle,
    cls: "bg-emerald-50 text-emerald-900 border-emerald-200",
    accent: "border-l-emerald-600",
  },
  sensory: {
    label: "Occupational Therapy",
    Icon: Hand,
    cls: "bg-amber-50 text-amber-900 border-amber-200",
    accent: "border-l-amber-600",
  },
  social: {
    label: "Social & Life Skills",
    Icon: Users,
    cls: "bg-teal-50 text-teal-900 border-teal-200",
    accent: "border-l-teal-600",
  },
};

export const disciplineAccent = (d: Discipline) => DISCIPLINE[d].accent;

const pillBase =
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold leading-tight";

export function DisciplinePill({ discipline, label }: { discipline: Discipline; label?: string }) {
  const { Icon, cls, label: defaultLabel } = DISCIPLINE[discipline];
  return (
    <span className={`${pillBase} ${cls}`}>
      <Icon aria-hidden className="h-4 w-4" />
      {label ?? defaultLabel}
    </span>
  );
}

export function TierBadge({ tier, label }: { tier: "A" | "B"; label?: string }) {
  if (tier === "A") {
    return (
      <span
        className={`${pillBase} border-emerald-200 bg-emerald-50 text-emerald-900`}
        title={label}
      >
        <ShieldCheck aria-hidden className="h-4 w-4" />
        Tier A · Strong Evidence
      </span>
    );
  }
  return (
    <span className={`${pillBase} border-amber-200 bg-amber-50 text-amber-900`} title={label}>
      <Feather aria-hidden className="h-4 w-4" />
      Tier B · Comfort &amp; Regulation
    </span>
  );
}

function MetaPill({ Icon, label, value }: { Icon: LucideIcon; label: string; value: ReactNode }) {
  return (
    <li className="flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 text-sm">
      <Icon aria-hidden className="h-4 w-4 shrink-0 text-spruce-700" />
      <span className="text-ink-soft">{label}</span>
      <span className="font-semibold text-ink">{value}</span>
    </li>
  );
}

/** Scan-at-a-glance prognosis: daily dose, early effect, visible gain. */
export function PrognosisPills({ dose, early, gain }: { dose: string; early: string; gain: string }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Prognosis at a glance">
      <MetaPill Icon={Timer} label="Daily dose" value={<span className="font-mono">{dose}</span>} />
      <MetaPill Icon={Sparkles} label="Early effect (wk 1–4)" value={early} />
      <MetaPill Icon={Target} label="Visible gain (wk 6–12)" value={gain} />
    </ul>
  );
}

export function AssentPill({ children }: { children?: ReactNode }) {
  return (
    <span
      className={`${pillBase} border-rose-line bg-rose-wash text-amber-900`}
    >
      <HeartHandshake aria-hidden className="h-4 w-4" />
      {children ?? "Child Assent & Safe Pause Rule"}
    </span>
  );
}
