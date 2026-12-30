"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon3D, type IconName } from "@/components/Icon3D";
import { ProfileSwitcher } from "@/components/ProfileSwitcher";

/** Five places only. Everything else lives under More. */
const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/today", label: "Today", icon: "today" },
  { href: "/path", label: "My path", icon: "milestone" },
  { href: "/board", label: "Child board", icon: "choose-two" },
  { href: "/values", label: "Values", icon: "follow-lead" },
  { href: "/more", label: "More", icon: "collection" },
];

/** Pages whose content changes with age and level, so the selector is useful there. */
const PROFILE_PAGES = ["/now", "/weeks", "/more", "/blueprint", "/pillars", "/environment"];

export function SiteHeader() {
  const pathname = usePathname();
  // No tabs during the quiz, so a new parent is not pulled away before finishing.
  const quiz = pathname === "/start";
  const isActive = (href: string) =>
    href === "/more"
      ? !["/", "/today", "/now", "/weeks", "/path", "/board", "/values", "/start", "/safety"].includes(pathname)
      : pathname === href || (href === "/today" && pathname === "/now") || (href === "/path" && pathname === "/weeks");

  const tabs = (className: string, itemClass: string, size: number) => (
    <nav aria-label="Main" className={className}>
      <ul className="flex justify-around gap-1">
        {TABS.map((item) => {
          const active = isActive(item.href);
          return (
            <li key={item.href} className="max-md:flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${itemClass} ${
                  active
                    ? "bg-gradient-to-b from-[#4a7fc9] to-[#244b8a] text-white shadow-lift"
                    : "text-ink-soft hover:bg-white/70 hover:text-spruce-800"
                }`}
              >
                <Icon3D name={item.icon} size={size} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      <header className="px-3 pt-3 md:sticky md:top-0 md:z-30 print:hidden">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-[2rem] px-4 py-2.5">
          <Link href="/" className="flex items-center gap-3 font-serif text-xl font-semibold leading-tight tracking-tight text-spruce-800">
            <span aria-hidden className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-white to-sage-100 shadow-card">
              <Icon3D name="milestone" size={34} />
            </span>
            NextStep
          </Link>
          {quiz ? null : tabs("hidden md:block", "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-medium lg:px-4 md:max-lg:[&>img]:hidden", 24)}
          <Link
            href="/safety"
            aria-current={pathname === "/safety" ? "page" : undefined}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-4 font-semibold text-spruce-800 shadow-card"
          >
            <Icon3D name="safety" size={24} />
            Safety
          </Link>
        </div>
      </header>
      {/* Outside the glass header, so it can sit at the bottom of a phone screen */}
      {quiz ? null : tabs(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 md:hidden print:hidden",
        "flex min-h-14 flex-col items-center justify-center rounded-2xl text-xs font-semibold",
        28,
      )}
      {PROFILE_PAGES.includes(pathname) ? <ProfileSwitcher /> : null}
    </>
  );
}
