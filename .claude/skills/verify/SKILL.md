---
name: verify
description: Check a copy-tripwire change by running the real CLI and the real pre-commit hook on sample files. Use after changing bin/ or lib/, before committing.
---

`bash scripts/check.sh` runs the unit tests. This is the other half: use the tool the way a project that installed it does, and read what it prints. It needs Node 18 or newer and git. No accounts, no network.

## Set up a project that uses it

From the repo root:

```bash
REPO=$PWD
rm -rf /tmp/ct-verify && mkdir /tmp/ct-verify && cd /tmp/ct-verify || exit 1
git init -q . && git config user.email test@example.com && git config user.name test && git config commit.gpgsign false
npm init -y > /dev/null && npm install --silent "$REPO"
echo 'node_modules/' > .gitignore
mkdir -p brand/goneidle-landing
echo 'We fixed the save bug. The patch notes are below.' > brand/goneidle-landing/good.md
echo 'Supercharge your farm and delve into v9.9.9, coming soon.' > brand/goneidle-landing/bad.md
echo '{"versions":["1.2.0"]}' > brand/goneidle-landing/version.json
```

`npm install` links to the repo, so later edits there show up here without installing again. Every block below starts with its own `cd`, because a new Bash call starts in the repo again.

## Go through the part you changed

**Audit** (`lib/audit.mjs`)

```bash
cd /tmp/ct-verify/brand/goneidle-landing || exit 1
npx --no -- copy-tripwire audit good.md; echo "exit $?"
npx --no -- copy-tripwire audit --patch-history version.json bad.md; echo "exit $?"
```

The good file prints `ok` and exits 0. The bad file exits 2 with `BANNED_PHRASE` twice, `UNLISTED_VERSION` for v9.9.9 and a `ROADMAP_PHRASE` warning. If you added or changed a heuristic, write one line that should trip it and one close to it that should not, and run both.

**Hook** (`lib/check.mjs`, `lib/install-hooks.mjs`, `lib/hook-compose.mjs`)

```bash
cd /tmp/ct-verify || exit 1
npx --no -- copy-tripwire install-hooks; cat .git/hooks/pre-commit
git add .gitignore package.json brand/goneidle-landing/good.md && git commit -qm good; echo "exit $?"
git add brand/goneidle-landing/bad.md && git commit -qm bad; echo "exit $?"
git log --oneline
```

The first commit goes through. The second is blocked with exit 1, and the log still shows only `good`.

## Try something that should fail

```bash
cd /tmp/ct-verify || exit 1
npx --no -- copy-tripwire audit --max-em-dash nope brand/goneidle-landing/good.md; echo "exit $?"
printf '#!/bin/sh\necho mine\n' > .git/hooks/pre-commit
npx --no -- copy-tripwire install-hooks; echo "exit $?"; cat .git/hooks/pre-commit
```

The bad option exits 64 and audits nothing. The unrelated hook is refused with exit 1 and is still the same two lines.

Show the commands you ran with their output and exit codes, then `rm -rf /tmp/ct-verify`.
