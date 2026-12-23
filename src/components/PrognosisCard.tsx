import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import {
  AssentPill,
  DisciplinePill,
  PrognosisPills,
  TierBadge,
  disciplineAccent,
  type Discipline,
} from "@/components/ClinicalPills";
import { PrintOpenDetails } from "@/components/PrintOpenDetails";
import { BulletList, Card } from "@/components/ui";
import type { Prognosis } from "@/data/clinicalMatrix";

function Drawer({
  n,
  title,
  defaultOpen = false,
  children,
}: {
  n: number;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group break-inside-avoid border-t border-line first:border-t-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-3 text-base font-semibold text-spruce-800 print:min-h-0 print:cursor-auto [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-wash font-mono text-sm text-spruce-700"
        >
          {n}
        </span>
        <span className="flex-1">{title}</span>
        <ChevronDown
          aria-hidden
          className="h-5 w-5 text-ink-soft transition-transform group-open:rotate-180 print:hidden"
        />
      </summary>
      <div className="pb-4 pl-10 pr-2 text-sm">{children}</div>
    </details>
  );
}

/** 7-point prognosis & execution card, shown inside each therapy module. */
export function PrognosisCard({
  title,
  discipline,
  data,
}: {
  title: string;
  discipline: Discipline;
  data: Prognosis;
}) {
  return (
    <Card className={`border-l-4 ${disciplineAccent(discipline)}`}>
      <PrintOpenDetails />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <DisciplinePill discipline={discipline} />
          <h3 className="text-2xl font-semibold text-spruce-800">{title}: what to do, what to expect</h3>
        </div>
        <TierBadge tier={data.evidence.tier} label={data.evidence.label} />
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        <strong className="font-semibold text-ink">{data.evidence.label}.</strong> {data.evidence.note}
      </p>

      <div className="mt-4">
        <PrognosisPills dose={data.quick.dose} early={data.quick.early} gain={data.quick.gain} />
      </div>

      <div className="mt-4">
        <Drawer n={1} title="Home activities & daily dosage" defaultOpen>
          <ol className="list-decimal space-y-1 pl-5">
            {data.home.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-wash p-3">
            <strong>Daily dosage:</strong> {data.home.dosage}
          </p>
        </Drawer>
        <Drawer n={2} title="First noticeable effect (weeks 1–4)" defaultOpen>
          <p>{data.firstEffect}</p>
        </Drawer>
        <Drawer n={3} title="Timeline & concrete milestone">
          <ul className="space-y-1">
            <li>
              <strong>Weeks 4–12:</strong> {data.timeline.weeks4to12}
            </li>
            <li>
              <strong>Months 3–6:</strong> {data.timeline.months3to6}
            </li>
            <li>
              <strong>Milestone to look for:</strong> {data.timeline.milestone}
            </li>
          </ul>
        </Drawer>
        <Drawer n={4} title="Do changes last or come back?">
          <p>{data.maintenance.lasting}</p>
          <BulletList items={data.maintenance.regression} className="mt-2" />
          <p className="mt-2">
            <strong>Keeping it going:</strong> {data.maintenance.ongoing}
          </p>
        </Drawer>
      </div>

      <div className="mt-3 rounded-2xl border border-rose-line bg-rose-wash p-4">
        <AssentPill />
        <p className="mt-3 text-sm">{data.assent}</p>
      </div>
      <p className="mt-3 text-xs text-ink-soft">
        Timelines are typical, not promises. Agree goals and amounts with your child’s own team.
      </p>
    </Card>
  );
}
