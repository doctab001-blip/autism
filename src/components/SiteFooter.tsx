"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstallPrompt } from "@/components/InstallPrompt";

const LINKS = [
  ["/reminders", "Routine reminders"],
  ["/summary", "Summary for your child’s therapist"],
  ["/about", "About this tool"],
  ["/privacy", "Privacy, backup and erase"],
] as const;

/** The disclaimer sits closed on the home page only. */
export function SiteFooter() {
  // Other pages only need room for the phone’s bottom tabs.
  if (usePathname() !== "/") return <div aria-hidden className="h-24 md:hidden print:hidden" />;
  return (
    <footer className="mt-10 border-t border-line bg-sage-50 max-md:pb-24 print:hidden">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 text-sm text-ink-soft">
        <InstallPrompt />
        <details className="rounded-xl border border-line bg-paper px-4 py-2">
          <summary className="min-h-11 cursor-pointer py-2 text-base font-semibold text-ink">
            Medical disclaimer and privacy
          </summary>
          <div className="mt-2 space-y-3 pb-2">
            <p>
              NextStep offers educational parent-coaching frameworks. It does not replace an individual
              diagnosis, a personalised support plan from your child’s clinicians, or emergency
              behavioral crisis care.
            </p>
            <p>
              If anyone is in immediate danger or seriously injured, contact your local emergency number
              straight away (for example 911, 999 or 112, depending on where you live) and follow your
              child’s written crisis plan.
            </p>
            <p>
              Always involve your child’s paediatrician, BCBA, speech-language pathologist and
              occupational therapist before starting or changing a programme.
            </p>
            <p>
              Your data is saved only on this device. Nothing is uploaded. Please do not enter a child’s full
              name, date of birth or other identifying details.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-1">
              {LINKS.map(([href, label]) => (
                <Link key={href} href={href} className="inline-flex min-h-11 items-center font-semibold text-spruce-700 underline">
                  {label}
                </Link>
              ))}
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
}
