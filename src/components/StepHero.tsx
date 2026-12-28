"use client";

import { useState } from "react";
import { StepPicture } from "@/components/StepPicture";
import { useFamilyPhoto } from "@/components/useFamilyPhoto";
import { ACTIVITY_SYMBOL } from "@/data/activityCards";
import { symbolSrc } from "@/data/symbols";

/**
 * The picture at the top of a step: the 3D step picture, or the picture card if
 * that is missing. A family photo for the card sits on top as a small inset.
 */
export function StepHero({ id, step }: { id: string; step: number }) {
  const [missing, setMissing] = useState(false);
  const symbol = ACTIVITY_SYMBOL[id];
  const photo = useFamilyPhoto(symbol);
  const card = symbolSrc(symbol);

  return (
    <div className="relative mx-auto w-full max-w-[min(20rem,23dvh)] md:max-w-[min(20rem,52dvh)]">
      {missing ? (
        // eslint-disable-next-line @next/next/no-img-element -- small local picture, saved for offline use
        <img src={photo ?? card} alt="" className="aspect-square w-full rounded-3xl object-cover shadow-lift" />
      ) : (
        <StepPicture id={id} step={step} className="w-full !rounded-3xl shadow-lift" onError={() => setMissing(true)} />
      )}
      {photo && !missing ? (
        // eslint-disable-next-line @next/next/no-img-element -- the family’s own photo, stored on this device
        <img
          src={photo}
          alt="Your photo"
          className="absolute bottom-2 right-2 h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-card"
        />
      ) : null}
    </div>
  );
}
