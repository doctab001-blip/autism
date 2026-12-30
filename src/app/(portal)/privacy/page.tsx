import { DataControls } from "@/components/DataControls";
import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export default function PrivacyPage() {
  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Your family’s information" title="Privacy" icon="safety">
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          NextStep is built so your child’s information never leaves your device. Last updated December 2026.
        </p>
      </PageTitle>

      <Card>
        <h2 className="text-xl font-semibold">The short version</h2>
        <ul className="mt-3 list-disc space-y-2 ps-5">
          <li>There are no accounts and no sign-in.</li>
          <li>Nothing you enter is sent to us or to anyone else. It is saved only in this browser or app, on this device.</li>
          <li>There is no advertising, no analytics and no tracking.</li>
          <li>You can save a backup file, restore it, or erase everything yourself at any time from the controls on this page.</li>
        </ul>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">What is saved on your device</h2>
        <ul className="mt-3 list-disc space-y-2 ps-5">
          <li>Your chosen age group and support level, plus the setup answers you give: a nickname, communication style, ten support-check answers, your top concerns and any optional notes.</li>
          <li>Checklists, the safety screen and your provider questions.</li>
          <li>Behavior (ABC) logs and practice trials you record, including any sleep, food, mood and sensory notes.</li>
          <li>Activity check-ins: which activity, how far you got, how it went, and any note or day details you add.</li>
          <li>Child board settings, including any photos you add and voices you record.</li>
          <li>Routine reminders you create.</li>
          <li>Values page: the two names shown there, your own tasks and their photos, and each child’s reflections, typed or recorded.</li>
        </ul>
        <p className="mt-3 text-ink-soft">
          Please use initials or a nickname for your child. Avoid full names, birth dates and other identifying details in notes.
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Camera, photos and microphone</h2>
        <p className="mt-2">
          The photo picker and the microphone are used only when you tap to add a photo or record a voice, on the child board or the Values page.
          Photos are shrunk and kept on your device. Voice clips are kept on your device. Neither is uploaded.
          You can remove any photo or voice at any time.
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">What the website host can see</h2>
        <p className="mt-2">
          When you open NextStep on the web, the company that hosts the site receives the usual technical request details,
          such as your IP address and browser type, in order to deliver the pages. That is separate from anything you enter in
          NextStep, which stays on your device. Reminders in your phone’s calendar are handled by your own calendar app.
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Backups and sharing</h2>
        <p className="mt-2">
          A backup file, a printed summary or a shared report contains what you logged. Store it privately, and share it only with people who
          support your child, such as their clinicians. Clearing your browser data, or uninstalling the app, removes the saved
          information from the device. Without a backup it cannot be recovered.
        </p>
        <div className="mt-4 print:hidden">
          <DataControls />
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Children and your choices</h2>
        <p className="mt-2">
          NextStep is for parents and carers. It does not collect anything from children or from adults, so there is no personal
          data for us to access, correct or delete. You hold the only copy, and you control it with the backup, restore and erase
          buttons on this page.
        </p>
        {CONTACT ? (
          <p className="mt-3">
            Questions about this policy: <a className="font-semibold text-spruce-700 underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </p>
        ) : null}
      </Card>
    </div>
  );
}
