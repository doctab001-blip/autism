/**
 * 3D picture cards for each exercise and game (public/steps). Step 0 is the
 * cover; steps 1..n match the written steps. They are decorative: the step text
 * beside them says everything a screen-reader user needs.
 */
export function StepPicture({ id, step, className = "" }: { id: string; step: number; className?: string }) {
  return (
    // Static, pre-sized WebP files that are precached for offline use.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/steps/${id}-${step}.webp`}
      alt=""
      width={390}
      height={390}
      className={`aspect-square rounded-2xl object-cover ${className}`}
    />
  );
}
