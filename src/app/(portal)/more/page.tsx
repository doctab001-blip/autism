import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "More" };

const GROUPS: { title: string; links: [string, string, string][] }[] = [
  {
    title: "Your child",
    links: [
      ["/now", "Right now", "A short activity for this moment"],
      ["/weeks", "One-week plans", "Asking, or bedtime and screens"],
      ["/start", "Redo the quiz", "Change age, priorities or level"],
      ["/plan", "Home plan", "Your picture plan for the week"],
    ],
  },
  {
    title: "Track",
    links: [
      ["/tracker", "Behavior log", "Note what happened before and after"],
      ["/progress", "Progress", "7 and 30 day charts"],
      ["/summary", "Therapist summary", "One page to share"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["/pillars", "Skill areas", "Speech, behavior, sensory and more"],
      ["/environment", "Home setup", "Make rooms easier"],
      ["/blueprint", "Full blueprint", "Everything for this age and level"],
    ],
  },
  {
    title: "App",
    links: [
      ["/reminders", "Reminders", "While the app is open"],
      ["/about", "About", "Who made this and review status"],
      ["/privacy", "Privacy", "Your data stays on this device"],
    ],
  },
];

export default function MorePage() {
  return (
    <>
      <PageTitle title="More">Age and support level are set above.</PageTitle>
      <div className="space-y-6">
        {GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={`g-${g.title.replace(" ", "-")}`}>
            <h2 id={`g-${g.title.replace(" ", "-")}`} className="text-xl font-bold">
              {g.title}
            </h2>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {g.links.map(([href, label, hint]) => (
                <li key={href}>
                  <Link href={href} className="glass flex min-h-16 items-center justify-between gap-3 rounded-2xl px-4 py-3">
                    <span>
                      <span className="block font-semibold text-spruce-800">{label}</span>
                      <span className="block text-sm text-ink-soft">{hint}</span>
                    </span>
                    <span aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
