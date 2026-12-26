"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon3D, type IconName } from "@/components/Icon3D";
import { ProfileSwitcher } from "@/components/ProfileSwitcher";

const NAV: { href: string; label: string; icon?: IconName }[] = [
  { href: "/", label: "Blueprint" },
  { href: "/today", label: "Today", icon: "today" },
  { href: "/path", label: "Goal path", icon: "collection" },
  { href: "/plan", label: "Home plan" },
  { href: "/pillars", label: "Pillars" },
  { href: "/environment", label: "Environment" },
  { href: "/tracker", label: "ABC Tracker" },
  { href: "/progress", label: "Progress" },
  { href: "/board", label: "Child Board" },
  { href: "/safety", label: "Safety", icon: "safety" },
];

export function SiteHeader() {
  const pathname = usePathname();
  // On phones the menu stays closed until asked for. It closes again once a page is chosen.
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="px-3 pt-3 md:sticky md:top-0 md:z-30 print:hidden">
        <div className="glass mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[2rem] px-4 py-2.5">
          <Link href="/" className="flex items-center gap-3 font-serif text-xl font-semibold leading-tight tracking-tight text-spruce-800">
            <span aria-hidden className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-white to-sage-100 shadow-card">
              <Icon3D name="milestone" size={34} />
            </span>
            Autism Plan
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((o) => !o)}
            className="min-h-11 rounded-full border border-white/80 bg-white/70 px-4 font-semibold text-spruce-800 shadow-card md:hidden"
          >
            {open ? "Close ✕" : "Menu ☰"}
          </button>
          <nav id="main-nav" aria-label="Main" className={`${open ? "block" : "hidden"} w-full md:block md:w-auto`}>
            <ul className="flex flex-wrap gap-1">
              {NAV.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-medium transition-all ${
                        active
                          ? "bg-gradient-to-b from-[#4a7fc9] to-[#244b8a] text-white shadow-lift"
                          : "text-ink-soft hover:bg-white/70 hover:text-spruce-800"
                      }`}
                    >
                      {item.icon ? <Icon3D name={item.icon} size={24} className="mr-1.5" /> : null}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>
      <ProfileSwitcher />
    </>
  );
}
