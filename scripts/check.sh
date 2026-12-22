#!/bin/bash
# Every check a change has to pass before it can merge. CI runs this on each PR,
# and .claude/hooks/on-stop.sh runs it whenever Claude finishes a turn in a cloud
# session, so keep it fast.
cd "$(dirname "$0")/.." || exit 1

failed=()
check() {
  echo "== $1"
  "${@:2}" || failed+=("$1")
}

# No dependencies to install. The spec reporter lists the failures at the end,
# which is the part the Stop hook shows Claude.
check "tests" node --test --test-reporter=spec test/*.test.mjs

echo
if [ ${#failed[@]} -gt 0 ]; then
  echo "FAILED:"
  printf '  %s\n' "${failed[@]}"
  exit 1
fi
echo "All checks passed."
