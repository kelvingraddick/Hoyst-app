#!/bin/bash
set -euo pipefail

if [[ $# -eq 0 ]]; then
  echo "error: Missing Sentry build script." >&2
  exit 1
fi

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
REACT_NATIVE_PATH="${REACT_NATIVE_PATH:-$PROJECT_DIR/../node_modules/react-native}"
PODS_ROOT="${PODS_ROOT:-$PROJECT_DIR/Pods}"
export PROJECT_DIR REACT_NATIVE_PATH PODS_ROOT

WITH_ENVIRONMENT="$REACT_NATIVE_PATH/scripts/xcode/with-environment.sh"
source "$WITH_ENVIRONMENT" ""
export WITH_ENVIRONMENT
export SENTRY_PROPERTIES="$PROJECT_DIR/sentry.properties"

if [[ "${CONFIGURATION:-}" != Release || "${PLATFORM_NAME:-}" != iphoneos || "${SENTRY_DISABLE_AUTO_UPLOAD:-}" == true ]]; then
  export SENTRY_DISABLE_AUTO_UPLOAD=true
else
  if [[ -z "${SENTRY_AUTH_TOKEN:-}" ]]; then
    GCLOUD_BIN="$(command -v gcloud || true)"
    if [[ -z "$GCLOUD_BIN" && -x /opt/homebrew/bin/gcloud ]]; then
      GCLOUD_BIN=/opt/homebrew/bin/gcloud
    fi
    if [[ -z "$GCLOUD_BIN" ]] || ! SENTRY_AUTH_TOKEN="$("$GCLOUD_BIN" --quiet --project=hoyst-firebase-app secrets versions access latest --secret=HOYST_SENTRY_AUTH_TOKEN 2>/dev/null)"; then
      echo "error: Sentry upload token unavailable from Firebase Secret Manager." >&2
      exit 1
    fi
    if [[ -z "$SENTRY_AUTH_TOKEN" ]]; then
      echo "error: Sentry upload token is empty." >&2
      exit 1
    fi
    export SENTRY_AUTH_TOKEN
  fi
fi

exec "$@"
