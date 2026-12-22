# Review instructions

Failure in this repo means bad copy passes as clean, or the installer damages a pre-commit hook somebody already had. That's always Important.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When `lib/hook-compose.mjs` changes, check that trailer-tripwire and screenshot-tripwire get the same change. The three copies have to stay identical.
- When text extraction in `lib/audit.mjs` changes, check that a banned phrase inside a code block, a `<style>` or a `<script>` still doesn't count.
- A change that makes a test, `scripts/check.sh`, the Stop hook or a workflow less strict is Important, even when CI is green.
- Skip lockfiles, generated files and anything CI already checks.
- Style and naming are a Nit. Report five of those at most.
