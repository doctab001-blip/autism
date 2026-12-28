"use client";

import { useEffect, useState } from "react";
import { hasVideo } from "@/components/ExerciseVideo";
import { StepPicture } from "@/components/StepPicture";
import { btnSecondary } from "@/components/ui";
import { useProfile } from "@/context/ProfileContext";

const FRAME_MS = 5000;

/** The written steps as a slow picture story. Works offline. */
function Storyboard({ id, steps }: { id: string; steps: string[] }) {
  const [frame, setFrame] = useState(0);
  // Only mounted after a tap, so window is available. Reduced motion starts paused.
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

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

/** Closed until asked for, so nothing moves or downloads by itself. */
export function StepDemo({ id, title, steps }: { id: string; title: string; steps: string[] }) {
  const { age } = useProfile();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = hasVideo(id) && !failed;

  return (
    <div>
      <button type="button" className={btnSecondary} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden>{open ? "▾" : "▶"}</span> {open ? "Hide the demo" : "Watch short demo"}
      </button>
      {open ? (
        <div className="mt-3">
          {video ? (
            <>
              <video
                controls
                playsInline
                preload="metadata"
                poster={`/videos/${id}.webp`}
                src={`/videos/${id}.mp4`}
                onError={() => setFailed(true)}
                aria-label={`Silent example video: ${title}`}
                className="aspect-video w-full max-w-md rounded-2xl bg-canvas object-contain"
              />
              <p className="mt-1 text-sm text-ink-soft">
                No sound.{age === "early" ? "" : " It shows a young child; the steps are the same for your child’s age."}
              </p>
            </>
          ) : (
            <Storyboard id={id} steps={steps} />
          )}
        </div>
      ) : null}
    </div>
  );
}
