# Firestore Android listener shutdown backport

`@react-native-firebase/firestore@23.8.8.patch` backports the Android changes in
[upstream PR 8940](https://github.com/invertase/react-native-firebase/pull/8940)
and [commit 602d7ad](https://github.com/invertase/react-native-firebase/commit/602d7ad).
Collection and document listeners detach before executor shutdown, and queued
snapshots discard `RejectedExecutionException` when their executor has stopped.

Hoyst's Play-installed Android 1.0 (2) reproduced this fatal exception while
returning from invitation sign-in on November 18, 2026. Version 3 includes this
backport. No iOS or JavaScript SDK behavior is changed.

pnpm applies the patch through `patchedDependencies`. The root `postinstall`
applies the same patch for npm and verifies an already-patched pnpm install.
SDK-version or source mismatches fail installation instead of silently losing
the fix. Review and remove this backport when upgrading to an SDK containing
both upstream changes.

The November 18 pnpm patch operation updated the lockfile and installed the
backport, then returned an ignored-build-scripts error for existing dependencies.
Their build permissions were left unchanged. This is not evidence of a passing
clean pnpm install. The installed backport, fresh npm-style patch application,
repeat application and SDK mismatch rejection were verified separately.

The QA-only `firestore-executor` activity probe invokes each real native snapshot
handler with its executor already shut down. Both handlers returned without a
crash in Android version 3 QA. It makes no backend calls. The probe activity is
absent from the public bundle. Returning sign-in and invitation handoff also
require separate native checks on the final Play install.
