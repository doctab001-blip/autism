/** Warm, low-glare colours for this page only. Each can be overridden by a CSS variable. */
export const panel = "rounded-3xl border border-[#eadfd2] bg-[var(--values-card,#FFFFFF)] p-5 shadow-sm sm:p-6";
const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 px-5 py-2 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60";
/* White on sage passes contrast; white on honey or terracotta does not, so those carry dark text or borders. */
export const primary = `${base} border-[var(--values-sage,#4F775A)] bg-[var(--values-sage,#4F775A)] text-white`;
export const secondary = `${base} border-[#eadfd2] bg-white text-[var(--values-ink,#3B2E26)]`;
export const chip = (on: boolean) =>
  `min-h-12 rounded-full border-2 px-4 py-2 text-base font-semibold text-[var(--values-ink,#3B2E26)] ${
    on ? "border-[var(--values-amber,#D98A2B)] bg-[#fbe9d0]" : "border-[#eadfd2] bg-white"
  }`;
export const field =
  "min-h-12 w-full rounded-xl border-2 border-[#d9cbbb] bg-white px-4 py-2 text-base text-[var(--values-ink,#3B2E26)]";
export const heading = "font-semibold text-[var(--values-ink,#3B2E26)]";
