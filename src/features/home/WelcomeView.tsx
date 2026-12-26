"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Icon3D, type IconName } from "@/components/Icon3D";
import { Card, btnPrimary } from "@/components/ui";
import { useIntake } from "@/lib/useIntake";

const HOW: { icon: IconName; title: string; text: string }[] = [
  { icon: "choose-two", title: "Answer a short quiz", text: "One question at a time, about 3 minutes." },
  { icon: "today", title: "Get today’s plan", text: "One exercise and one movement game, about 10 minutes." },
  { icon: "milestone", title: "Collect a star", text: "Tap how it went and move on when you are ready." },
];

/** First screen for a new parent. Once set up, the app opens straight on Today. */
export function WelcomeView() {
  const router = useRouter();
  const { intake } = useIntake();

  useEffect(() => {
    if (intake) router.replace("/today");
  }, [intake, router]);

  return (
    <div className="mx-auto max-w-xl text-center">
      <h1 className="text-4xl font-semibold leading-tight text-spruce-800 sm:text-5xl">
        10 minutes a day with your autistic child
      </h1>
      <p className="mt-3 text-lg text-ink-soft">
        Play-based home practice matched to your child. Support and skills, not a cure.
      </p>
      <Link href="/start" className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
        Start the quiz
      </Link>
      <p className="mt-2 text-sm text-ink-soft">Free. Private: your answers stay on this device.</p>
      <ol className="mt-8 space-y-3 text-left">
        {HOW.map((h) => (
          <li key={h.title}>
            <Card as="div" className="flex items-center gap-4 !p-4">
              <Icon3D name={h.icon} size={56} />
              <div>
                <h2 className="text-lg font-bold">{h.title}</h2>
                <p className="text-ink-soft">{h.text}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-ink-soft">
        Created by Dr Tabassum Akhtar, physician (MBBS, MRCP(UK)).{" "}
        <Link href="/about" className="font-semibold text-spruce-700 underline underline-offset-4">
          About and review status
        </Link>
      </p>
    </div>
  );
}
