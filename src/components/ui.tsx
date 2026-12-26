import { Icon3D, type IconName } from "@/components/Icon3D";
import { CardThumb } from "@/components/PictureCard";
import { symbolForText } from "@/data/symbolPairs";
import type { ReactNode } from "react";

/** Shared class strings and tiny presentational helpers (no state). */

export const btn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2 text-base font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-gradient-to-b from-[#4a7fc9] to-[#244b8a] text-white shadow-lift hover:brightness-110`;
export const btnAccent = `${btn} bg-gradient-to-b from-[#f58a6c] to-[#e0583a] text-white shadow-[0_12px_26px_-12px_rgb(224_88_58_/_0.7),inset_0_1px_0_rgb(255_255_255_/_0.4)] hover:brightness-105`;
export const btnSecondary = `${btn} border border-white/80 bg-white/70 text-spruce-700 shadow-card backdrop-blur-md hover:bg-white`;
export const btnDanger = `${btn} border border-clay-100 bg-clay-50 text-clay-700 hover:bg-clay-100`;
export const btnOnDark = `${btn} bg-white text-spruce-800 shadow-card hover:bg-sage-50`;
export const btnGhostOnDark = `${btn} border border-white/30 text-white hover:bg-white/10`;
export const inputClass =
  "min-h-12 w-full rounded-xl border border-line bg-paper px-4 py-2 text-base text-ink placeholder:text-ink-soft/70";

export function Card({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "li";
}) {
  return (
    <Tag className={`glass avoid-break rounded-3xl p-6 sm:p-7 ${className}`}>
      {children}
    </Tag>
  );
}

export function PageTitle({
  eyebrow,
  title,
  icon,
  children,
}: {
  eyebrow?: string;
  title: string;
  icon?: IconName;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 flex items-start gap-4">
      {icon ? <Icon3D name={icon} size={72} className="hidden sm:block" /> : null}
      <div>
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-3 py-1 text-sm font-medium text-spruce-700">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sage-500" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] text-spruce-800 sm:text-5xl">{title}</h1>
        {children ? <div className="mt-3 max-w-3xl text-lg text-ink-soft">{children}</div> : null}
      </div>
    </header>
  );
}

export function BulletList({
  items,
  className = "",
  variant = "dot",
  pictures = false,
}: {
  items: string[];
  className?: string;
  variant?: "dot" | "check";
  /** Shows the matching picture card beside each line that has one. */
  pictures?: boolean;
}) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          {variant === "check" ? (
            <span
              aria-hidden
              className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-wash text-sm font-bold text-spruce-700"
            >
              ✓
            </span>
          ) : (
            <span aria-hidden className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-sage-500" />
          )}
          <span className="flex-1">{item}</span>
          {pictures ? <CardThumb id={symbolForText(item)} /> : null}
        </li>
      ))}
    </ul>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-5 text-xl font-semibold text-spruce-700 first:mt-0">{children}</h3>;
}
