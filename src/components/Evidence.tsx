"use client";

import { useProfile } from "@/context/ProfileContext";
import {
  ASSENT_GENERAL,
  ASSENT_SIGNS,
  EVIDENCE_META,
  PROTOCOL_META,
  type EvidenceLevel,
  type ProtocolKey,
} from "@/data/pathEvidence";

/** Small pill showing the evidence level, with a plain-text description for screen readers. */
export function EvidenceBadge({ level, className = "" }: { level: EvidenceLevel; className?: string }) {
  const meta = EVIDENCE_META[level];
  return (
    <span
      className={`inline-flex min-h-8 items-center rounded-full border px-3 text-sm font-semibold ${meta.classes} ${className}`}
      title={meta.description}
    >
      <span className="sr-only">Evidence level: </span>
      {meta.label}
    </span>
  );
}

/** Evidence badge plus the one-line reason, for a protocol or tool. */
export function EvidenceLine({ protocol }: { protocol: ProtocolKey }) {
  const meta = PROTOCOL_META[protocol];
  return (
    <div className="mt-2 flex flex-wrap items-start gap-2 text-sm text-ink-soft">
      <EvidenceBadge level={meta.evidence} />
      <span className="max-w-2xl pt-1">{meta.why}</span>
    </div>
  );
}

/** Child Voice & Assent protocol, shown on every module. */
export function ChildVoice({ protocol }: { protocol?: ProtocolKey }) {
  const { profile } = useProfile();
  const line = protocol ? PROTOCOL_META[protocol].assent : ASSENT_GENERAL;
  return (
    <aside
      aria-label="Child voice and assent"
      className="mt-4 rounded-xl border border-calm-200 bg-calm-50 p-4 text-sm"
    >
      <p className="font-semibold text-calm-700">
        <span aria-hidden>🗣️</span> Child voice and assent
      </p>
      <p className="mt-1">{line}</p>
      <p className="mt-2 text-ink-soft">{ASSENT_SIGNS[profile.age]}</p>
    </aside>
  );
}
