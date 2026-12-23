"use client";

import Image from "next/image";
import { useState } from "react";

/** Calm illustrated fallback: soft gradient with a winding path. Never shows a broken-image icon. */
function Fallback({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="absolute inset-0 grid place-items-center bg-gradient-to-br from-wash via-sage-100 to-amber-wash"
    >
      <svg viewBox="0 0 200 120" className="h-2/3 w-2/3 max-w-xs text-spruce-700/70" fill="none" aria-hidden>
        <path
          d="M10 100 C 50 100, 60 60, 100 64 S 150 96, 170 50 S 190 20, 196 14"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="1 9"
        />
        <circle cx="100" cy="64" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="170" cy="50" r="7" fill="currentColor" />
        <path d="M30 70 q8 -22 20 -4 q-6 14 -20 4z" fill="currentColor" opacity="0.35" />
        <path d="M150 104 q10 -18 22 -2 q-8 12 -22 2z" fill="currentColor" opacity="0.35" />
      </svg>
    </div>
  );
}

/**
 * Photo with a warm, soft-bordered frame and a graceful fallback if it fails to load.
 * The wrapper sets the size: give it a height or aspect ratio via className.
 */
export function SafeImage({
  src,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 40vw, 100vw",
  priority = false,
  rounded = "rounded-2xl",
  position = "center",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rounded?: string;
  position?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative overflow-hidden ${rounded} border border-line bg-wash shadow-card ${className}`}
    >
      {failed ? (
        <Fallback label={alt} />
      ) : (
        <>
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            quality={70}
            onError={() => setFailed(true)}
            style={{ objectPosition: position }}
            className="object-cover"
          />
          {/* soft warm duotone wash */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-amber-100/25 mix-blend-multiply" />
          <div aria-hidden className={`pointer-events-none absolute inset-0 ${rounded} ring-1 ring-inset ring-white/40`} />
        </>
      )}
    </div>
  );
}
