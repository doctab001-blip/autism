import { ACTIVITIES } from "@/data/activities";

/**
 * 3D picture cards for each exercise and game (public/steps). Step 0 is the
 * cover; steps 1..n match the written steps. They are decorative: the step text
 * beside them says everything a screen-reader user needs.
 */
const ACTIVITY_IDS = new Set(ACTIVITIES.map((a) => a.id));

export function StepPicture({ id, step, className = "" }: { id: string; step: number; className?: string }) {
  return (
    // Static, pre-sized WebP files that are precached for offline use.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // Activities have no separate cover picture, so their first step is the cover.
      src={`/steps/${id}-${ACTIVITY_IDS.has(id) ? Math.max(step, 1) : step}.webp`}
      alt=""
      width={768}
      height={768}
      className={`aspect-square rounded-2xl object-cover ${className}`}
    />
  );
}
