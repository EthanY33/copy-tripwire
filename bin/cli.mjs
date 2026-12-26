#!/usr/bin/env node
// copy-tripwire CLI dispatcher.
//   copy-tripwire audit [--json] [--patch-history <path>] [--max-em-dash <n>] [--max-bullets <n>] <file>...
//   copy-tripwire check                       # audit currently-staged copy under brand/goneidle-landing/
//   copy-tripwire install-hooks               # install pre-commit gate
//   copy-tripwire help

function help(exit = 0) {
  console.log(`copy-tripwire — pattern-checker for marketing copy

Usage:
  copy-tripwire audit [--json] [--patch-history <path>] [--max-em-dash <n>] [--max-bullets <n>] <file>...
  copy-tripwire check                            Audit staged .md/.html/.txt under brand/goneidle-landing/
  copy-tripwire install-hooks                    Install pre-commit gate (composes with trailer-tripwire / screenshot-tripwire)
  copy-tripwire help                             Show this message

Short alias: \`ct\` works the same as \`copy-tripwire\`.

Findings levels: CRITICAL (block, exit 2), WARN (advisory), NOTE (informational).
Catches: AI-overused phrases ("delve" / "tapestry" / "supercharge" / etc.),
em-dash overdose, fabricated roadmap versions (cross-checks against
--patch-history JSON), heavy bullet density. See README for the full
heuristic table.
`);
  process.exit(exit);
}

const [, , cmd, ...rest] = process.argv;

if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") help(0);

try {
  if (cmd === "audit") {
    const { runAuditCli } = await import("../lib/audit.mjs");
    await runAuditCli(rest);
  } else if (cmd === "check") {
    await import("../lib/check.mjs");
  } else if (cmd === "install-hooks") {
    const { installHooks } = await import("../lib/install-hooks.mjs");
    process.exitCode = installHooks().ok ? 0 : 1;
  } else {
    console.error(`copy-tripwire: unknown command "${cmd}"\n`);
    help(64);
  }
} catch (e) {
  console.error(e);
  process.exitCode = 1;
}
