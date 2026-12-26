"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProfileSwitcher } from "@/components/ProfileSwitcher";

const NAV = [
  { href: "/", label: "Blueprint" },
  { href: "/plan", label: "My plan" },
  { href: "/pillars", label: "Pillars" },
  { href: "/environment", label: "Environment" },
  { href: "/tracker", label: "ABC Tracker" },
  { href: "/progress", label: "Progress" },
  { href: "/board", label: "Child Board" },
  { href: "/safety", label: "Safety" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-[#FAF9F6]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-3 font-serif text-xl font-semibold tracking-tight text-spruce-800">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-sage-500 to-spruce-700 text-lg text-white shadow-card">
            ∞
          </span>
          HomePath Autism
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-1">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-base font-medium transition-colors ${
                      active
                        ? "bg-spruce-700 text-white"
                        : "text-ink-soft hover:bg-sage-100 hover:text-spruce-800"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <ProfileSwitcher />
    </header>
  );
}
