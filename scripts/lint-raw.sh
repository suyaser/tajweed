#!/bin/sh
# Raw values added in screens and shared components since <base> (CLAUDE.md "Design": tokens only).
# Lines that already had them are the migration audit's (docs/migration/audit.md), not this check's.
#   scripts/lint-raw.sh [base=origin/main]
base=${1:-origin/main}
hits=$(git diff -U0 "$base"...HEAD -- 'src/screens' 'src/components' 'mobile/lib/screens' 'mobile/lib/ui/kit.dart' \
  | grep '^+[^+]' | grep -E '#[0-9a-fA-F]{6}\b|Color\(0x|\b[a-z-]+-\[[0-9.]+(px|rem)\]')
[ -z "$hits" ] && exit 0
echo "Raw values added (use a token or a shared component):"; echo "$hits"; exit 1
