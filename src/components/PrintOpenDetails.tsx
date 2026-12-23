"use client";

import { useEffect } from "react";

/** Opens every <details> while printing, then restores the previous state. */
export function PrintOpenDetails() {
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const before = () => {
      closed = Array.from(document.querySelectorAll<HTMLDetailsElement>("details:not([open])"));
      closed.forEach((d) => d.setAttribute("open", ""));
    };
    const after = () => {
      closed.forEach((d) => d.removeAttribute("open"));
      closed = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return null;
}
