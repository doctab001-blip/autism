import { ShieldCheck } from "lucide-react";

/** The “Stop if” safety note, with the same calm shield everywhere. */
export function StopIf({ children, className = "" }: { children: string; className?: string }) {
  return (
    <p className={`flex items-start gap-3 rounded-2xl border border-clay-100 bg-clay-50 p-3 ${className}`}>
      <ShieldCheck aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-clay-700" />
      <span>
        <span className="font-semibold text-clay-700">Stop if: </span>
        {children}
      </span>
    </p>
  );
}
