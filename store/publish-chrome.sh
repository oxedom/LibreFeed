#!/bin/sh
# Upload a Chrome ZIP and submit it for review. Goes public once approved.
# Usage: store/publish-chrome.sh librefeed-0.6.0-chrome.zip
# Needs CHROME_PUBLISHER_ID and CHROME_TOKEN, an access token with the chromewebstore scope.
# The API can't change the listing text or images. Edit those in the developer dashboard.
set -eu
zip=$1
version=$(unzip -p "$zip" manifest.json | jq -r .version)
api=${CHROME_API:-https://chromewebstore.googleapis.com}
item="publishers/$CHROME_PUBLISHER_ID/items/bihamlgecindjjkaijmfbjanjjmjfmip"

call() {
  body=$(curl -sS --fail-with-body --max-time 120 -H "Authorization: Bearer $CHROME_TOKEN" "$@") || {
    echo "Chrome: request failed. $body" >&2
    exit 1
  }
}
get() { printf %s "$body" | jq -r "$1"; }

call "$api/v2/$item:fetchStatus"
state=$(get '.submittedItemRevisionStatus.state // ""')
if get '.publishedItemRevisionStatus, (.submittedItemRevisionStatus | select(.state == "PENDING_REVIEW" or .state == "STAGED"))
    | .distributionChannels[]?.crxVersion' | grep -qxF "$version"; then
  echo "Chrome: $version is already published or in review."
  exit 0
fi
if [ "$state" = PENDING_REVIEW ]; then
  echo "Chrome: an earlier version is still in review. Run this again once it is approved, or cancel that review in the dashboard." >&2
  exit 1
fi

call -X POST -H 'Content-Type: application/zip' --data-binary "@$zip" "$api/upload/v2/$item:upload"
upload=$(get .uploadState)
tries=0
while [ "$upload" = IN_PROGRESS ] && [ "$tries" -lt 30 ]; do
  sleep "${CHROME_POLL:-5}"
  tries=$((tries + 1))
  call "$api/v2/$item:fetchStatus"
  upload=$(get .lastAsyncUploadState)
done
if [ "$upload" != SUCCEEDED ]; then
  echo "Chrome: the upload did not succeed. $body" >&2
  exit 1
fi

call -X POST -H 'Content-Type: application/json' -d '{}' "$api/v2/$item:publish"
get '.warningInfo.warnings[]? | "Chrome warning: \(.reason) \(.description)"'
state=$(get .state)
case "$state" in
  PENDING_REVIEW | PUBLISHED) echo "Chrome: $version submitted ($state)." ;;
  *) echo "Chrome: unexpected answer. $body" >&2; exit 1 ;;
esac
