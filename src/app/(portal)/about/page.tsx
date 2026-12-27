import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "About this tool" };

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <PageTitle eyebrow="What NextStep is" title="About this tool" icon="first-then">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          Please read this once. It explains what NextStep can and cannot do.
        </p>
      </PageTitle>

      <Card>
        <h2 className="text-xl font-semibold">Who made this</h2>
        <p className="mt-2">
          NextStep was created by Dr Tabassum Akhtar, a physician: MBBS (2012) and MRCP(UK) (2022), with a
          background in internal medicine.
        </p>
        <h3 className="mt-4 text-lg font-semibold">Clinical review</h3>
        <p className="mt-2">
          Clinical reviewer: Dr. T. Akhtar (MBBS, MRCP-UK), who also created NextStep. Review date: not yet
          recorded.
        </p>
        <p className="mt-2">No independent autism specialist has reviewed NextStep yet.</p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Educational support, not medical care</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>NextStep offers educational frameworks for parents of autistic children. It is not a medical device.</li>
          <li>It does not diagnose, treat or monitor any condition, and it does not replace advice from your child’s clinicians.</li>
          <li>Please involve your child’s paediatrician, speech-language pathologist, occupational therapist and behavior specialist before starting or changing a programme.</li>
          <li>In an emergency or if anyone is in danger, contact your local emergency number first.</li>
        </ul>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">How to read the timelines and amounts</h2>
        <p className="mt-2">
          The amounts of practice and the “what you might notice” timelines are typical ranges used to help you plan.
          They are not promises. Every child’s pace is different, and progress is not a straight line. The aim is skill-building
          and communication access, in ways that respect your child, and not to change who they are.
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">How the evidence labels work</h2>
        <p className="mt-2">
          Each therapy area carries a tier. Tier A means strong support from research for function-based and naturalistic approaches.
          Tier B covers comfort, regulation and adaptive participation. These labels describe the weight of research for an approach in
          general. They do not predict results for your child.
        </p>
        <p className="mt-2">
          The Safety page lists approaches that families should be careful with, red flags, and questions to ask any provider.
          It is guidance for conversations with your child’s team, not a list of instructions.
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Your information</h2>
        <p className="mt-2">
          Everything you enter stays on your device. See the <Link href="/privacy" className="font-semibold text-spruce-700 underline">privacy page</Link>.
        </p>
      </Card>
    </div>
  );
}
