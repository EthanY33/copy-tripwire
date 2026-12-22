# copy-tripwire

Pre-commit gate for AI-default patterns in marketing prose. Sibling of `trailer-tripwire` and `screenshot-tripwire`. ESM only, Node >= 18, zero dependencies. The README has the commands, the flags and the heuristics table.

Run `bash scripts/check.sh` before you call a change done. CI runs the same script on Node 18, 20 and 22, on Ubuntu and Windows.

## Hook contract
All three tripwires write to one pre-commit file, so a change here can break the other two.
- `lib/hook-compose.mjs` is byte for byte the same file in all three repos (pure functions, no fs). Change it in trailer-tripwire and copy it here, so the copies stay identical. `lib/install-hooks.mjs` is this repo's own thin wrapper.
- Hook file: `git rev-parse --git-path hooks` + `/pre-commit`, which honours core.hooksPath and linked worktrees.
- Own block: `# copy-tripwire:v1` / `npx --no -- copy-tripwire check || exit $?` / `# copy-tripwire:v1 end`. Reinstall rewrites only that block.
- Siblings' blocks and hand-written lines are never changed, because they aren't ours. Old generated hooks migrate to one block per gate (screenshot, trailer, copy). An unrelated hook is refused untouched.

## What `check` reads
- Staged blobs (index content, not the working tree) of .md/.html/.htm/.txt under `brand/goneidle-landing/`, and nothing else. The path is hardcoded in `lib/check.mjs`.
- `brand/goneidle-landing/version.json`, if present, for `UNLISTED_VERSION`. Shapes: `patchHistory[].version`, `versions[]`, root array, top-level `version`.

## Text extraction
- Before phrase matching, strip Markdown fenced and inline code and HTML `<script>`/`<style>` bodies, so a banned phrase in a CSS class or a JS string doesn't trip. Strip HTML tags before density word counts, so the numbers reflect what readers see. The README promises both.
- `audit` decodes UTF-8 (BOM dropped) and BOM-marked UTF-16; `check` is UTF-8 only. Anything undecodable is `AUDIT_FAIL`, because a clean result on garbled text would be a false pass.

## Scope
- README Roadmap items (sentiment, reading level, brand-voice deviation, sentence-shape stats, Node API docs): add one only when a real failure case appears.
- Not on npm. Install via tarball `https://github.com/EthanY33/copy-tripwire/archive/<commit-sha>.tar.gz`. Publishing to npm for the first time is Ethan's call and hasn't been made.
