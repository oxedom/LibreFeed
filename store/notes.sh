#!/bin/sh
# Print the changelog entry for one version. Usage: store/notes.sh 0.6.0
set -eu
awk -v heading="## $1 " '
  index($0, heading) == 1 { on = 1; next }
  /^## / { on = 0 }
  on && (NF || seen) { seen = 1; print; if (NF) found = 1 }
  END { exit !found }
' "$(dirname "$0")/../CHANGELOG.md"
