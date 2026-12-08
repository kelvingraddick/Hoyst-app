# Android beta

Started November 16, 2026. Distribution target: a Google Play testing link. Kelvin requested emulator-only testing for now because the Galaxy A21 is unavailable due to its swollen battery. Physical-device checks are deferred.

## November 27 public access and website activation

Safari Play Console shows submission 2, the open-track resumption submitted November 20, as **Published**. The canonical public URL is `https://play.google.com/apps/testing/com.wavelinkllc.hoyst`. An existing signed-in Google account outside both internal tester addresses now reaches the Hoyst enrollment page with **Become a tester**, replacing the earlier App not available error. Kelvin completed enrollment personally and confirmed that the Google Play listing offers Install. Safari independently showed **You are a tester** on that outside-list account. This verifies public enrollment and listing access, not a new physical Android installation.

The existing website chat is refreshing the isolated platform-aware release against current production files, preserving signup/confirmation revision pins, policies and associations. The outside-list check passed and the website update is live. Hosting version `19e253b2fdf0b48b` enables the canonical Android enrollment URL on the homepage and Circle invitations. Android visitors see Android first; iPhone visitors see iPhone first; desktop keeps equal choices. Separate installation guidance preserves TestFlight’s return-to-link/no-code flow and the invitation install-and-return sequence. The new invitation revision is `invitepage-00031-yeb`, pinned by `fh-android-20261127`. All 32 unrelated existing Hosting file hashes, policies, app associations, non-invitation configuration and both email-function pins/revisions were preserved. An independent production API/HTTP readback passed. Evidence: `outputs/android-public-access-20261127/independent-production-verification.json` and `outputs/android-web-20261127/publication/`. Physical Android and spoken VoiceOver checks remain deferred.

## November 20 open-track restoration history

Live Play submission history confirms the original twelve-change submission was published on November 18 at 7:27 p.m. Eastern. On November 20, the open-testing track was nevertheless paused, and its version 3 release showed Superseded / Not published. The pause prevented public distribution; the history does not establish who or what paused it.

Kelvin requested restoring the track, verifying public access and then publishing the Android website choices. At that check, the status-only **Resume track** change had been submitted separately and showed Changes in review with Google quick checks running. No replacement binary was uploaded. The track settings expose unlimited testers, all 178 country/region entries, and the public candidate URL `https://play.google.com/apps/testing/com.wavelinkllc.hoyst`. The outside-list account still received **App not available** on November 20. Settings showing Active are not sufficient evidence that resumption has reached public distribution.

Kelvin chose to perform final enrollment himself once available. Website publication was held until that check passed on November 27. The existing website chat prepared isolated Hosting and invitePage packages, passed 27 focused checks plus builds/typechecks, and read back all live signup/confirmation revision pins without deploying. Evidence: `outputs/android-open-track-20261120/` and `outputs/android-web-20261120/preparation/README.md`.

## November 18 public-beta expansion

Kelvin approved expanding to free, English-language open testing for adults 18+ in all supported countries. The current internal enrollment link remains restricted and must not be used in public website or campaign buttons. No public enrollment URL has been verified yet.

Version 1.0 (3) was published to internal testing on November 18 at 2:54 p.m. Eastern. Its AAB SHA-256 is `68458e4bea4151184573359be0c850561824922810161859248b44d185914fbc`. It includes the approved report/block controls, Android-specific help, verified HTTPS invitations, native Sentry privacy filtering and the narrow RNFirebase listener-shutdown fix described below. Matching JavaScript maps/native debug files were uploaded. Public probe exclusion and 16 KB APK ZIP alignment passed.

An actual Play update from version 2 to 3 passed on the API 36 emulator, with installer `com.android.vending`, retained account/profile/commitments and `hoyst.app: verified`. After sign-out, the canonical HTTPS Circle invitation opened the correct signed-out preview. Returning email login completed without the version 2 crash and restored the existing-membership **View Circle** action. A new personal non-skip Tap In saved through the native UI; Firebase readback confirmed `status=done`. A cold canonical HTTPS invitation retained login and correct membership. Analytics remained off on this public QA installation. Evidence files begin `play-v3-` under the candidate directory. These are Play-distributed emulator checks, not physical-device or outside-list open-enrollment evidence.

**Version 2 blocker fixed in version 3:** the actual Play version 2 sign-out/invitation/sign-in sequence crashed with `RejectedExecutionException` in RNFirebase Firestore `sendOnSnapshotEvent`. The durable Android-only upstream backport detaches collection/document listeners before executor shutdown and safely drops late rejected snapshot callbacks. Both handlers passed a QA-only terminated-executor probe. Version 3 also passed the previously failing returning sign-in sequence on the actual Play installation. See `patches/README.md` for upstream provenance and pnpm/npm hooks. Version 2 is superseded and must not be promoted.

An actual Google Play update from version 1 to version 2 succeeded on the preserved API 36 emulator. Signed-in Home and its prior QA profile were retained. Android reports the expected Play signing certificate and `hoyst.app: verified`. A cold canonical HTTPS invitation launched directly into Hoyst and showed the correct private test Circle. This is Play-distributed emulator evidence, not a physical-device check or proof of open enrollment.

Sentry received a controlled Java exception and an unhandled NDK crash in `android-native-qa`, release `hoyst@1.0-qa+2`, distribution `2`. The newer NDK event `e998a3e8b9a04c985407f3a34bdf59fe` symbolicates `HoystNativeQaProbe.cpp:6` using the uploaded matching debug ID. Its error details are withheld, geo values are filtered, and request data, extra fields, breadcrumbs and attachments are absent. An older Java receipt exposed server-added geographic information; Hoyst-project scrubbers were tightened, with the newer NDK payload confirming filtering. The actual Play-installed version 2 Firestore crash also arrived as HOYST-C, event `2865674f6b5b4c6281fb3c7df7886860`, release `hoyst@1.0+2`, distribution `2`, environment `beta`. It retains the native stack while withholding exception details, filtering every geo value and omitting request, extras and breadcrumbs. Older events are not retroactively cleaned. Controlled QA receipt does not establish a physical public-device crash path.

The Play-signing association file is live at `https://hoyst.app/.well-known/assetlinks.json`; the website chat verified the existing iOS association bytes and all signup/confirmation rewrite pins remained unchanged. The verified cold-open result above now covers a real Play-signed version 2 install. Signed-out, warm, existing-membership, approval-required and no-app/public-website handoffs remain individually tracked release checks.

The dedicated review account was explicitly approved and created. Its password is stored privately and in Firebase Secret Manager. Native email login, profile completion from a deliberately staged incomplete-profile fixture, the real Android notification-permission prompt, and a first non-skip Tap In passed on the API 37 internal QA variant. Three private sample commitments were created through the authenticated backend for subsequent native checks. A targeted OneSignal reminder reached the Android tray and opened the correct personal commitment. This was controlled delivery, not execution of a scheduled reminder job. Native Circle reporting reached the private moderation queue with `internalQa: true`; blocking hid the seeded peer's feed content and removed its nudge action, and unblocking restored them. PostHog receipt and administrative internal-account exclusion were subsequently verified as documented below. Keep this review account for Google, exclude its activity from tester metrics, and never commit the credential.

All eleven initial Play setup tasks are complete. Store listing text, icon, feature graphic and four ordered 1080 by 1920 actual Android candidate screenshots are saved for review. The Data safety questionnaire is saved with all 17 selected categories complete, live deletion URLs validated, encrypted transport, account/data deletion routes and phone-number anti-abuse sharing disclosed. Search terms are declared ephemeral following source review of both deployed discovery handlers. The advertising-ID declaration is No: the merged manifest has no AD_ID permission, and the RevenueCat transitive library is not invoked through attribution-identifier APIs. Kelvin confirmed that only Hoy artwork was AI-generated. The feature graphic and Home, Progress and invitation screenshots are labelled; the original icon and logo-only Tap In capture are not. Saved selections were read back before submission.

The open release **1.0 (3) Public Android beta** is saved, targeting all 177 named countries/regions plus Rest of World. All 12 changes were submitted on November 18. Publishing overview confirms **Changes in review**, with post-submission automated checks running. Pre-submission checks cleared. The account-level trader-status notice has a February 2027 deadline; no trader declaration or public developer-profile change was made. Google review and outside-list public enrollment remain required. No public Android launch is complete.

The existing PostHog dashboard is now named **Hoyst public beta: iPhone and Android**. All eight SQL insights were run and saved, including combined distinct-account totals, a new first-onboarding-platform table, mature activation/repeat cohorts and separate Android/TestFlight destination clicks. The live event list shows the review account's Android onboarding completion and saved Tap In. Expanded onboarding properties confirm `platform=android`, `app_build=2`, `app_version=1.0-qa`, `environment=beta`, `is_internal=true` and GeoIP disabled. Expanded Tap In properties confirm the same Android/internal/build/environment values, `mode=personal`, `cadence=daily`, `outcome=done`, and GeoIP disabled. The review person hovercard confirms `hoyst_internal=true`. Native QA therefore remains excluded from saved tester metrics. Evidence: `posthog-native-receipt.json` and three live UI screenshots in the candidate evidence directory. Kelvin approved the exact safety Privacy supplement and unlocked the Mac; browser inspection resumed. See [the safety-review procedure](beta-launch/safety-review.md) for the private moderation queue and retention limits.

Evidence for this candidate is under `outputs/android-public-beta-20261118/`. Approved global Terms, Privacy including the safety supplement, and deletion instructions are published. Hosting version `b18f44c895965c38` changed only those three HTML files; all other file bytes, associations and signup/confirmation revision pins were preserved. Publication evidence is in `outputs/policy-publication-20261118/`. The Android homepage CTA remains disabled until verified public enrollment. Physical Android and spoken VoiceOver checks remain deferred. Promotion materials are prepared with both platforms and `hoyst_beta` campaign tags; Android public claims remain drafts until the agreed gates pass.

## Play Console

Use **Wave Link Development**, the active organization account. The older **Wave Link, LLC** account is closed and is not the publishing account for this app.

- App: Hoyst
- Package: `com.wavelinkllc.hoyst`
- Default language: English (US)
- Pricing: Free
- [App dashboard](https://play.google.com/console/u/1/developers/6828668491513363209/app/4976213000167479733/app-dashboard)
- [Internal release draft](https://play.google.com/console/u/1/developers/6828668491513363209/app/4976213000167479733/tracks/4701233289820167573/releases/1/prepare)

Kelvin reviewed and checked the Developer Program Policies and US export declarations before app creation. Version `1.0 (1) Android beta` was uploaded and published to internal testing on November 17, 2026. Play shows the track Active and the release Available to internal testers. The only selected list is Hoyst internal testers, containing the approved development and personal tester accounts. The personal account was added on November 18 after Kelvin encountered the not-invited message; both saved entries were verified in Play Console. Kelvin reported accepting the personal account invitation on November 18, then seeing Item not found when the Play Store opened. The track remains Active with both saved tester accounts. Phone Play Store account selection and cache/access refresh are being checked; personal-phone installation is not yet verified.

[Join the Android internal beta](https://play.google.com/apps/internaltest/4701233289820167573) while signed into the approved Google account. Play may temporarily display `com.wavelinkllc.hoyst (unreviewed)` until store setup and review are complete. This is an internal release, not a production or open-testing launch.

## Native build configuration

- Compile and target SDK: 36 (Android 16). Minimum SDK: 24 (Android 7).
- Android Gradle plugin: 8.9.2. Gradle wrapper: 8.12. Java: 17.
- React Native Config loads the environment through its Android Gradle script.
- `hoyst://join/<code>` opens the existing invitation coordinator. Verified HTTPS App Links require the Play app-signing fingerprint and a matching website association file; they are not established by the custom scheme alone.
- Release builds require a dedicated upload signing configuration and public beta analytics flags. They no longer fall back to the development certificate.
- The `qa` variant bundles JavaScript and uses the registered debug certificate, version suffix `-qa`, and internal analytics. It is for local QA only.
- The Android Tap In composer uses a fixed expanded native sheet and lets the native viewport anchor its footer. QA found that the previous compact initial stop clipped controls until an upward drag. iOS retains its measured compact/expanded behavior. Automated regression checks and native Android 16 emulator verification passed. The footer and controls are visible at initial presentation, and a photo-proof Tap In saved successfully.

Google currently requires API 36 for new app submissions. See [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-en) and [minimum Android build tool versions](https://developer.android.com/build/releases/about-agp).

## Local environments and signing

Local files are ignored by git:

| File | Purpose |
| --- | --- |
| `.env` | Existing development environment |
| `.env.android-qa` | `APP_ENV=beta`, `ANALYTICS_INTERNAL=true`, `ANALYTICS_DEBUG=false` |
| `.env.android-beta` | `APP_ENV=beta`, `ANALYTICS_INTERNAL=false`, `ANALYTICS_DEBUG=false` |
| `android/app/google-services.json` | Firebase Android client configuration |
| `android/keystore.properties` | Upload keystore location and passwords |
| `.beta-private/android-signing/hoyst-upload.p12` | Encrypted upload keystore generated for Hoyst |

The two Android environment files were copied from the existing client configuration with the flags above changed. They contain client configuration only. Keep server credentials out of every bundled environment file.

The upload keystore and properties have mode `600`. Back up both securely before relying on this key for ongoing Play uploads. This task has not established an off-device backup. `android/keystore.properties.example` documents the format. CI can use `HOYST_UPLOAD_STORE_FILE`, `HOYST_UPLOAD_STORE_PASSWORD`, `HOYST_UPLOAD_KEY_ALIAS`, and `HOYST_UPLOAD_KEY_PASSWORD` instead.

Google Play signs distributed installs with its app-signing certificate. The Play app-signing certificate's SHA-1 and SHA-256 were registered with the existing Hoyst Firebase Android app on November 17. Public fingerprints are recorded in `outputs/android-beta-20261117/play-signing-fingerprints.json`. Google sign-in was verified from an actual Play Store installation on the API 36 emulator on November 17. The installed base APK signature matches the registered Play SHA-1; the current Firebase Android OAuth client and bundled web client configuration also match. The universal APK downloaded from Play was verified to match this certificate; adb installation succeeded, but Google Play automatic protection blocked its launch with “Get this app from Play.” No installer check or security setting was bypassed. The manually installed Play APK was removed afterward to prepare for a clean Play Store installation.

## Rebuild

Put Node 22.11 or newer on `PATH` before invoking Gradle. A daemon started without Node may continue failing native code generation; stop that daemon and retry with the correct environment.

```sh
cd android
./gradlew :app:assembleQa -PreactNativeArchitectures=arm64-v8a --no-daemon
./gradlew :app:bundleRelease :app:assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a,x86_64 --no-daemon
```

Use separate invocations for QA and public release so React Native Config selects the correct environment. `ENVFILE` can override that selection, but signing-time checks reject a release with the wrong internal/public flag.

Version defaults are `1.0` and code `3`. After a successful Play upload, increase the code for each subsequent bundle:

```sh
./gradlew :app:bundleRelease -PHOYST_VERSION_CODE=3 -PHOYST_VERSION_NAME=1.0 --no-daemon
```

Outputs:

- `android/app/build/outputs/apk/qa/app-qa.apk`
- `android/app/build/outputs/apk/release/app-release.apk`
- `android/app/build/outputs/bundle/release/app-release.aab`

QA and Play builds share the package name but have different signing certificates. Android cannot update one over the other. Preserve any needed local data before switching installations.

## Validation evidence

Build evidence is under `outputs/android-beta-20261116/`; final native-flow and Play/OneSignal evidence is under `outputs/android-beta-20261117/`. These builds include the current shared checkout, including earlier uncommitted app changes; they are not a clean tagged release.

| Check | Result |
| --- | --- |
| TypeScript | Passed |
| Focused auth, phone, cancellation, push, beta analytics, monitoring, feedback, story-share, invitation, composer, and sheet tests | 13 suites, 218 tests passed |
| Scoped lint for the sheet change | 0 errors; 12 inline-style warnings |
| Native debug build | Passed before the target SDK upgrade |
| Standalone arm64 QA APK targeting API 36 | Passed |
| Signed release AAB and APK targeting API 36, arm64/armv7/x86_64 | Passed |
| Release signature | Verified with `apksigner` |
| APK ZIP alignment | Passed `zipalign -c -P 16 -v 4` |
| Packaged 64-bit ELF libraries | All 80 APK/AAB entries have at least 16 KB load alignment |
| Bundled JavaScript | Present in the release APK |
| Compiled QA/public telemetry flags | Verified in generated BuildConfig without printing configuration values |
| Pixel 10, API 37, 16 KB pages | QA APK cold-launched without Metro; email sign-in, profile save, onboarding completion, and private commitment creation succeeded before the sheet fix |
| Fresh Android 16/API 36, 4 KB pages | Initial signed release APK installed and launched without Metro before the sheet fix |
| QA profile persistence | Verified through an authenticated read of its Firebase profile |
| QA commitment persistence | Verified its membership and personal/photo-proof configuration through authenticated Firebase reads |
| Final API 36 QA build | Cold-launched, signed in, and displayed the fixed expanded Tap In sheet |
| Photo-proof Tap In | Selected synthetic image with the native photo picker, logged 20 minutes, and verified completed status, quantity, and photo URL in Firebase |
| Relaunch persistence | Auth and completed Tap In retained after force-stop/relaunch |
| Story sharing | Preview rendered and Android image share chooser opened; no recipient selected and no post sent |
| Invitations | Fresh cold-start and warm custom-scheme preview passed; invitation survived email sign-in, and native Join Circle created the expected active membership |
| Play artifact | Downloaded original uploaded AAB and verified exact SHA-256 match to local final bundle; Play reports 16 KB support |
| Internal testing | Published and available to the two approved Google accounts |
| Play Store installation | Installed 1.0 (1) through the native Play Store; Android reports installer and initiating package `com.android.vending` |
| Play-installed first launch | Opened from Play and reached Hoyst guest Home |
| Google sign-in from Play build | First attempt returned NETWORK_ERROR; retry succeeded, existing Home/Circle loaded, and Firebase verified Google provider and a new sign-in timestamp |
| Google session persistence | Authenticated Home retained after force-stop and cold relaunch |
| Android push platform | Activated in OneSignal with a dedicated restricted Firebase service account; delivery and opening passed on the API 36 emulator |

The rebuilt QA APK and public AAB/APK include the sheet fix. Headless API 36 testing with software graphics proved stable after earlier visible emulator stalls. The final native checks use the internal QA variant against disposable fixture accounts; profiles and Circles were seeded for this validation, while sign-in, Tap In, photo attachment, sharing, and joining were exercised through native UI. Earlier API 37 checks exercised profile and private commitment creation through native UI.

The later `play-recheck/` evidence establishes an actual Play Store installation and completed Google login, including server verification and session retention after cold relaunch. Physical-device and later-version Play update behavior remain unverified. The initial Google NETWORK_ERROR recovered on retry; no app or authentication configuration change was needed, and its root cause was not proven.

## Android push configuration

Kelvin approved creating `hoyst-onesignal-fcm@hoyst-firebase-app.iam.gserviceaccount.com` and transferring its private JSON key to the existing Hoyst OneSignal app. Its only project roles are `roles/firebasecloudmessaging.admin` and `roles/firebase.viewer`, following [OneSignal's recommended restricted roles](https://documentation.onesignal.com/docs/en/android-firebase-credentials). Firebase Cloud Messaging API is enabled. OneSignal shows Google Android (FCM) Active. A test push targeted only the disposable subscribed Android emulator. The notification title/body appeared in the Android tray, and tapping it opened Hoyst Inbox. Notification permission was granted through adb for this delivery test; this does not establish the onboarding permission-prompt flow. The dedicated account has exactly those two roles, verified from the IAM policy. No broad Firebase administrator key was uploaded. Private credentials must stay outside source control and bundled client configuration.

## Remaining work

- Verify updating a later version through Play. Initial installation, Google sign-in, and cold-relaunch session persistence have passed on the emulator.
- Complete beta monitoring receipt verification.
- Back up the upload signing key securely off-device.
- Complete store metadata/review and decide on broader beta access before adding the Android link to public recruitment surfaces. Two Google accounts belonging to Kelvin are currently allowed.
- Defer physical-device checks until Kelvin has a replacement Android phone available.

Reward purchasing remains gated by the existing rollout. No RevenueCat Android key was present in the local configuration. This work does not enable purchasing or change production reward flags.

## Upload and QA records

The download listing became available later on November 17. Play Store installation and Google sign-in evidence is in `outputs/android-beta-20261117/play-recheck/`, including sanitized install, certificate, configuration, and Firebase-auth verification records. The emulator remains installed and signed into the approved existing account.

The bundle is published to internal testing. `outputs/android-beta-20261117/play-upload-check.json` records the exact uploaded-file comparison, `play-internal-published.png` records Play's active/available state, and `native-tap-in-results.json` records final emulator outcomes.

The first disposable QA account from November 16 was deleted and verified clean; see `outputs/android-beta-20261116/qa-cleanup.json`. Both November 17 disposable accounts were deleted through the app callable, then scoped admin reads confirmed Auth, profile, private records, and owned Circles were removed. See `outputs/android-beta-20261117/qa-cleanup.json`. Temporary credentials, raw logs, and the local FCM JSON private key were removed after testing; OneSignal retains the approved key. Do not count QA fixture activity as outside-QA beta activity. An earlier public release guest launch may have emitted guest analytics before the internal QA variant was selected; no public-build onboarding or Tap In was performed.
