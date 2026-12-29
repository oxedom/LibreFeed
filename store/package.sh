#!/bin/sh
# Make unsigned review copies from the same source that runs unpacked.
set -eu
cd "$(dirname "$0")/.."
version=$(jq -r .version extension/manifest.json)
out="$PWD/web-ext-artifacts"
mkdir -p "$out"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export TZ=UTC LC_ALL=C
cp -R extension/. "$work/"
for target in source chrome firefox; do
  case "$target" in
    source) cp extension/manifest.json "$work/manifest.json" ;;
    chrome) jq 'del(.browser_specific_settings)' extension/manifest.json > "$work/manifest.json" ;;
    firefox) jq 'del(.minimum_chrome_version)' extension/manifest.json > "$work/manifest.json" ;;
  esac
  name="librescroll-$version-$target.zip"
  (
    cd "$work"
    touch -t 200001010000 *.css *.html *.js *.json *.svg icons/*.png
    zip -Xq "$name" *.css *.html *.js *.json *.svg icons/*.png
    mv "$name" "$out/"
  )
  (cd "$out" && sha256sum "$name")
done
