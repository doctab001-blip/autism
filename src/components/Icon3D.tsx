import Image from "next/image";

/** The 3D icon set in public/icons (512 px WebP with transparent background). */
export const ICON_NAMES = [
  "today",
  "plan",
  "collection",
  "morning-picture",
  "first-then",
  "follow-lead",
  "feeling-faces",
  "heavy-work",
  "calm-corner",
  "balloon-breath",
  "choose-two",
  "ask-card",
  "wait-say",
  "timer",
  "warning-job",
  "milestone",
  "safety",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

/** Decorative icon (hidden from screen readers; the text next to it carries the meaning). */
export function Icon3D({
  name,
  size = 48,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={`/icons/${name}.webp`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={`shrink-0 select-none ${className}`}
    />
  );
}
