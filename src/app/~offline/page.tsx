import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/ui";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold text-spruce-800">You’re offline</h1>
      <p className="text-lg text-ink-soft">
        This page isn’t saved on your device yet. Your saved logs and settings are safe.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/board" className={btnPrimary}>
          Open the child board
        </Link>
        <Link href="/" className={btnSecondary}>
          Go to the portal
        </Link>
      </div>
    </main>
  );
}
