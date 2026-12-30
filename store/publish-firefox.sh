#!/bin/sh
# Submit a Firefox ZIP and the listing text to Mozilla. Goes public once approved.
# Usage: store/publish-firefox.sh librefeed-0.6.0-firefox.zip
# Needs WEB_EXT_API_KEY and WEB_EXT_API_SECRET. Mozilla accepts each version number once.
set -eu
here=$(dirname "$0")
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
unzip -q "$1" -d "$work/extension"
version=$(jq -r .version "$work/extension/manifest.json")
sh "$here/notes.sh" "$version" > "$work/notes"
jq --rawfile notes "$work/notes" '.version.release_notes["en-US"] = ($notes | sub("\\s+$"; ""))' \
  "$here/firefox/metadata.json" > "$work/metadata.json"
pnpm dlx web-ext@10 sign --no-input --no-config-discovery --channel=listed --approval-timeout=0 \
  -s "$work/extension" -a "$work/artifacts" --amo-metadata="$work/metadata.json"
echo "Firefox: $version submitted."
