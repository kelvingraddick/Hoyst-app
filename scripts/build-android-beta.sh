#!/bin/bash
set -euo pipefail
TASK_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION_CODE="${1:-4}"
VERSION_NAME="${2:-1.0}"
[[ "$VERSION_CODE" =~ ^[1-9][0-9]*$ ]] || { echo 'Invalid Android version code.' >&2; exit 1; }
[[ "$VERSION_NAME" =~ ^[a-zA-Z0-9.+_-]+$ ]] || { echo 'Invalid Android version name.' >&2; exit 1; }
if [[ -z "${SENTRY_AUTH_TOKEN:-}" ]]; then
  SENTRY_AUTH_TOKEN="$(gcloud --quiet --project=hoyst-firebase-app secrets versions access latest --secret=HOYST_SENTRY_AUTH_TOKEN 2>/dev/null)" || { echo 'Approved Sentry upload credential is unavailable.' >&2; exit 1; }
  [[ -n "$SENTRY_AUTH_TOKEN" ]] || { echo 'Sentry upload credential is empty.' >&2; exit 1; }
  export SENTRY_AUTH_TOKEN
fi
export SENTRY_RELEASE="hoyst@$VERSION_NAME+$VERSION_CODE" SENTRY_DIST="$VERSION_CODE"
export SENTRY_PROPERTIES="$TASK_ROOT/android/app/sentry.properties"
cd "$TASK_ROOT/android"
./gradlew :app:bundleRelease :app:assembleRelease -PHOYST_VERSION_CODE="$VERSION_CODE" -PHOYST_VERSION_NAME="$VERSION_NAME" -PreactNativeArchitectures=arm64-v8a,armeabi-v7a,x86_64 --no-daemon
# Upload matching, unstripped native object files, including native dependency metadata.
NATIVE_OBJECTS="$TASK_ROOT/android/app/build/intermediates/merged_native_libs/release/mergeReleaseNativeLibs/out/lib"
[[ -d "$NATIVE_OBJECTS" ]] || { echo 'Matching native objects were not produced.' >&2; exit 1; }
"$TASK_ROOT/node_modules/@sentry/cli/bin/sentry-cli" debug-files upload --org wave-link --project hoyst "$NATIVE_OBJECTS"
