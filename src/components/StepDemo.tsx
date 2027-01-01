"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { StepPicture } from "@/components/StepPicture";
import { btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";
import { showsVideo } from "@/data/ageFit";

const FRAME_MS = 5000;

/**
 * Short 3D example videos (public/videos) with background sound. They are not
 * precached for offline use; the picture story stands in for them offline.
 */
const VIDEOS = new Set(["morningPicture", "firstThen", "followLead", "feelingFaces", "heavyWork", "balloonBreath", "calmCorner", "chooseTwo", "askWithCard", "waitAndSay", "warningJob", "stopGo", "delivery", "copyMe", "rollBack", "slowStretch"]);

export const hasVideo = (id: string) => VIDEOS.has(id);

/** The written steps as a slow picture story. Works offline. */
function Storyboard({ id, steps }: { id: string; steps: string[] }) {
  const [frame, setFrame] = useState(0);
  // It is always on screen, so nothing moves until the parent presses play.
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setFrame((n) => (n + 1) % steps.length), FRAME_MS);
    return () => clearTimeout(timer);
  }, [playing, frame, steps.length]);

  return (
    <figure className="max-w-sm">
      <StepPicture key={frame} id={id} step={frame + 1} className="w-full" />
      <figcaption className="mt-2">
        <span className="block text-sm font-semibold text-calm-700">
          Picture {frame + 1} of {steps.length}
        </span>
        {steps[frame]}
      </figcaption>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={btnSecondary} onClick={() => setPlaying((p) => !p)}>
          {playing ? "Pause pictures" : "Play pictures"}
        </button>
        <button type="button" className={btnSecondary} onClick={() => setFrame((n) => (n + 1) % steps.length)}>
          Next picture
        </button>
      </div>
    </figure>
  );
}

const subscribe = (change: () => void) => {
  window.addEventListener("online", change);
  window.addEventListener("offline", change);
  return () => {
    window.removeEventListener("online", change);
    window.removeEventListener("offline", change);
  };
};

/** Always on screen. A video never plays or downloads until pressed; offline it becomes the picture story. */
export function StepDemo({ id, title, steps }: { id: string; title: string; steps: string[] }) {
  const [failed, setFailed] = useState(false);
  const headingId = useId();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const { age } = useProfile();
  const video = VIDEOS.has(id) && showsVideo(age) && online && !failed;

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="mb-2 font-semibold text-spruce-800">
        Watch an example
      </h3>
      {video ? (
        <>
          <video
            controls
            playsInline
            preload="none"
            poster={`/videos/${id}.webp`}
            src={`/videos/${id}.mp4`}
            onError={() => setFailed(true)}
            aria-label={`Example video: ${title}`}
            className="aspect-video w-full max-w-xl rounded-2xl bg-canvas object-contain"
          />
          <details className="mt-2 max-w-xl">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-800">Written steps for this video</summary>
            <ol className="list-decimal space-y-1 ps-5">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        </>
      ) : (
        <Storyboard id={id} steps={steps} />
      )}
    </section>
  );
}
