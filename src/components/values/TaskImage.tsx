"use client";

import Image from "next/image";
import { useState } from "react";

/** 16:9 picture: the task photo, else the 3D stand-in, else a plain card. Never a broken image. */
export function TaskImage({
  src,
  standIn,
  label,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  className = "",
}: {
  src?: string;
  standIn?: string;
  label: string;
  sizes?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const current = [src, standIn].find((s): s is string => !!s && !failed.includes(s));
  return (
    <div className={`relative aspect-video overflow-hidden rounded-2xl bg-[#f6ead9] ${className}`}>
      {current ? (
        <Image
          src={current}
          alt=""
          fill
          sizes={sizes}
          // Served as the saved file, so the offline copy is the one requested. They are already small.
          unoptimized
          className={current === standIn ? "object-contain" : "object-cover"}
          onError={() => setFailed((f) => [...f, current])}
        />
      ) : (
        <span aria-hidden className="absolute inset-0 grid place-items-center px-3 text-center text-sm font-semibold text-[#3B2E26]">
          {label}
        </span>
      )}
    </div>
  );
}
