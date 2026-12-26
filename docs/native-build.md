# Building the iOS and Android apps (Capacitor)

The app is the same Next.js code, bundled as static files and wrapped by Capacitor.
Run these on your Mac (Node 24+; Xcode for iOS; Android Studio for Android).

## One-time setup
```bash
npm install
npm run build:native        # creates ./out (the offline bundle)
npx cap add ios             # creates ./ios
npx cap add android         # creates ./android
```
Then edit `capacitor.config.json`: set `appId` to a **new, unique** reverse-domain ID for Autism Plan
(it cannot be changed after release, and must differ from any other app you publish).
Use the same ID when you create the app in App Store Connect and Google Play Console.

## Every update
```bash
npm run cap:ios       # builds, syncs, opens Xcode
npm run cap:android   # builds, syncs, opens Android Studio
```
Then Archive (Xcode) or Build > Generate Signed Bundle (Android Studio) and upload.

## Permissions to declare
iOS (`ios/App/App/Info.plist`):
- `NSCameraUsageDescription`: "Take a picture for your child's visual board."
- `NSPhotoLibraryUsageDescription`: "Choose a picture for your child's visual board."
- `NSMicrophoneUsageDescription`: "Record a familiar voice for the visual board."

Android (`android/app/src/main/AndroidManifest.xml`): `CAMERA`, `RECORD_AUDIO`, `POST_NOTIFICATIONS`.
Check the Local Notifications plugin docs for the current alarm and boot-reminder settings.

## Notes
- The native bundle turns off Next.js image optimisation and the security headers (apps have no server).
  Hero photos still load from Unsplash when online; the app shows its illustrated fallback offline.
  Before release, download the five photos into `public/` (check each licence) so they work offline.
- App icons and splash screens: generate with `npx @capacitor/assets generate` from a 1024px icon.
- Test on a real iPhone and an Android phone: install, airplane mode, camera, microphone, reminders
  (close the app and wait for one), backup share sheet, restore.
