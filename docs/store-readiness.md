# Store readiness checklist (HomePath Autism)

Internal notes for preparing App Store / Google Play submissions. Requirements change: re-check each
store's current policy pages before submitting.

## 1. Positioning (decide before writing listings)
- Audience: **parents and carers**, not children. Do not opt into Apple's Kids Category (it restricts third-party
  analytics and links, and adds parental-gate rules). Age rating is set by content; the app has no user-generated
  content shared with others, no web browsing, no purchases.
- Category: Education or Health & Fitness (Parenting). Avoid "Medical" unless you intend regulated-device review.
- Wording to use: "educational", "parent-coaching", "support planning". Wording to avoid: "treat", "diagnose",
  "cure", "therapy that improves…", "clinically proven".

## 2. Privacy answers (match /privacy exactly)
- Data collected: **none**. No accounts, analytics, ads, crash reporters or third-party SDKs.
  The setup wizard stores a child nickname, intake answers and daily check-ins **on the device only** (never sent anywhere), so keep
  the answer "not collected" only while that stays true, and say so in the listing's privacy text.
- Apple "App Privacy" label: Data Not Collected.
- Google Play Data safety: no data collected, no data shared; data is processed on-device only.
- Permissions the native shell will request: camera/photos (child-board pictures), microphone (voice clips),
  notifications (routine reminders). Each needs a plain purpose string (iOS Info.plist usage descriptions).
- Public privacy policy URL: `/privacy` on the live site. Set `NEXT_PUBLIC_CONTACT_EMAIL` so the page shows a contact address.

## 3. Content review (needs a clinician's sign-off, not code)
A qualified clinician should review and approve, then record the reviewer name and date:
- [ ] `src/data/clinicalMatrix.ts`: daily amounts, "first effect" and timeline wording for all 9 profiles.
- [ ] `src/data/safetyContent.ts`: treatments-to-avoid list, red flags, co-occurring conditions screen.
- [ ] Evidence tier labels (A/B) against the project evidence review.
- [ ] `src/data/intake.ts` and `src/features/plan/buildPlan.ts`: question wording, the rough level cut-offs (unvalidated), plan step text, and the new home-safety tips (door chime, stop picture, neighbour/photo card).
- [ ] Emergency wording is appropriate for each launch country (numbers differ by country).
- [ ] Once reviewed, a "Reviewed by" line can be added to /about with the reviewer's own wording.

## 4. Native features that justify an app (Apple 4.2)
Already in the web app: offline use, installable, camera/photo capture, voice recording, speech, visual timer,
backup/restore, printable summary. Add through Capacitor plugins: local notifications (reliable reminders),
share sheet / Files integration for backups, haptics, app badge. Aim for several real native features.

## 5. Accounts and costs (verify current fees)
- Apple Developer Program (yearly fee). Google Play Console (one-time fee); new personal accounts may need a
  closed-testing period with testers before production.
- Android first: Trusted Web Activity (PWABuilder/Bubblewrap) from the hosted site. iOS: Capacitor shell.
- Public site must not sit behind Vercel login protection (needed for the Android digital asset link and for anyone to use it).

## 6. Before first submission
- [ ] Privacy policy URL live, contact email set.
- [ ] Clinician review completed (section 3).
- [ ] Screenshots without a real child's photo or name.
- [ ] Support URL and listing text avoid medical claims (section 1).
- [ ] Test on a real iPhone and Android phone: install, offline, camera, microphone, reminders, backup/restore.
