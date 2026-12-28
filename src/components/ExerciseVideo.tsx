"use client";

import { useProfile } from "@/context/ProfileContext";

/**
 * Short 3D example videos (public/videos), made without sound. They are not
 * precached for offline use, and nothing downloads until a parent opens one.
 * The written steps beside them say everything the video shows.
 */
const VIDEOS = new Set(["morningPicture", "firstThen", "followLead", "feelingFaces", "heavyWork", "balloonBreath"]);

export const hasVideo = (id: string) => VIDEOS.has(id);

export function ExerciseVideo({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  const { age } = useProfile();
  if (!VIDEOS.has(id)) return null;
  return (
    <details className={className}>
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-sage-800">
        <span aria-hidden className="mr-2">▶</span>Watch an example (10 seconds)
      </summary>
      <video
        controls
        playsInline
        preload="none"
        poster={`/videos/${id}.webp`}
        src={`/videos/${id}.mp4`}
        aria-label={`Silent example video: ${title}`}
        className="mt-2 aspect-video w-full max-w-md rounded-2xl bg-canvas object-contain"
      />
      <p className="mt-1 text-sm text-ink-soft">
        No sound. Needs an internet connection.
        {age === "early" ? "" : " It shows a young child; the steps are the same for your child’s age."}
      </p>
    </details>
  );
}
