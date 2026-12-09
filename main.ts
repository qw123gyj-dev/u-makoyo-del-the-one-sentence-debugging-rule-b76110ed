// The One-Sentence Debugging Rule
// -------------------------------
// A field of hand-written candidate rules is scored against the judge's
// criteria, in the brief's order (lexicographic comparison: the first
// criterion where two candidates differ decides):
//   1. a debugging rule that helps find/fix bugs faster
//   2. targets one specific, real trap
//   3. concrete and battle-tested, usable the same day
//   4. crisp and memorable mid-debug, one sentence under 200 chars
//   5. high-leverage, saves real time
// Each criterion is scored 1-5. Ties break to the shorter text, then to
// alphabetical order (deterministic). The winner is written to
// $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output/entry.txt) with no
// trailing newline, read back, and verified byte-for-byte against the gate:
// UTF-8, 1-200 characters, not only whitespace. Any violation fails loudly.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Scores for criteria 1-5, in the brief's order. Hand-assigned below,
  // with the reasoning in the comment next to each candidate.
  scores: [number, number, number, number, number];
  note: string;
}

const CANDIDATES: Candidate[] = [
  {
    // Trap: flaky, unreproducible state. Move: reproduce on demand in a
    // script before touching code. C2=4 (a named trap, but "reproduce it"
    // is the oldest advice in debugging), C3=4, C4=4, C5=4.
    text: "Before you touch the code, make the bug fail on demand in a script; if you cannot reproduce it, you have not found it yet.",
    scores: [5, 4, 4, 4, 4],
    note: "flaky state -> reproduce-first script",
  },
  {
    // Trap: silent failure returning success. Move: verify the effect the
    // call was supposed to produce, not the return value. C2=5 (the exact
    // trap the brief names), C3=4, C4=5 ("hide behind a green checkmark"),
    // C5=5 (kills hours spent trusting a lying green light).
    text: "Never trust a success return: verify the effect the call was supposed to produce, or the bug will hide behind a green checkmark.",
    scores: [5, 5, 4, 5, 5],
    note: "silent success -> verify the effect, not the return code",
  },
  {
    // Trap: environment drift between machines. Move: diff versions, env
    // vars and data before touching code. C2=5, C3=5 (a literal checklist),
    // C4=4, C5=4.
    text: "When it works on your machine but fails in prod, diff the environment first \u2014 versions, env vars, data \u2014 before you touch the code.",
    scores: [5, 5, 5, 4, 4],
    note: "environment drift -> diff the environment first",
  },
  {
    // Trap: unchecked assumption. Move: write the assumption down and test
    // it first. C2=5, C3=4, C4=4, C5=4.
    text: "Write down the one assumption your fix depends on, then test that assumption first; most bugs are unexamined beliefs, not broken code.",
    scores: [5, 5, 4, 4, 4],
    note: "unchecked assumption -> test the assumption first",
  },
  {
    // Trap: race that only shows under load. Move: force the timing with a
    // sleep or a barrier before rewriting logic. C2=5, C3=5 (a concrete
    // experiment, not advice), C4=4, C5=4 (stops a needless rewrite).
    text: "If a bug only appears under load, it is a race: force the timing with a sleep or a barrier before you rewrite the logic.",
    scores: [5, 5, 5, 4, 4],
    note: "race under load -> force the timing before rewriting logic",
  },
  {
    // Trap: flaky state. Move: shrink the input and freeze the seed until
    // it fails every time. C2=4, C3=4, C4=4, C5=3 (reproduction is a means,
    // not the fix).
    text: "A bug you cannot reproduce is a bug you cannot fix: shrink the input and freeze the seed until it fails every time.",
    scores: [5, 4, 4, 4, 3],
    note: "flaky state -> shrink input, freeze seed",
  },
  {
    // Trap: regression from a recent change. Move: bisect the last change
    // before reading code. C2=4 (real, but not one of the brief's named
    // traps), C3=5, C4=5 ("the diff is the suspect list"), C5=5.
    text: "When something that worked yesterday broke today, bisect the last change before reading the code; the diff is the suspect list.",
    scores: [5, 4, 5, 5, 5],
    note: "regression -> bisect the last change first",
  },
  {
    // Trap: wrong data at the boundary. Move: print the actual input at
    // the boundary, not the imagined one. C2=4, C3=5, C4=4, C5=4.
    text: "If the logic is right and the output is wrong, the bug is in the data: print the actual input at the boundary, not the input you imagined.",
    scores: [5, 4, 5, 4, 4],
    note: "bad data -> print the actual input at the boundary",
  },
  {
    // Trap: silent failure returning success. Move: assert the outcome,
    // not the return code. C2=5, C3=4, C4=5 ("is lying to you"), C5=5.
    text: "A function that returns success without proving its effect is lying to you: assert the outcome, not the return code.",
    scores: [5, 5, 4, 5, 5],
    note: "silent success -> assert the outcome, not the return code",
  },
  {
    // Trap: unchecked assumption. Move: list assumptions, disprove them
    // cheapest first. C2=5, C3=4, C4=4, C5=4.
    text: "When the code looks right, the bug is in what you assumed: list your assumptions and disprove them one at a time, starting with the cheapest.",
    scores: [5, 5, 4, 4, 4],
    note: "unchecked assumption -> disprove assumptions cheapest first",
  },
  {
    // Trap: a failure that only happens in the test environment (CI),
    // never on a developer's machine. Move: run the same test locally
    // inside the CI container before touching the application code.
    // C2=5 (a named, specific trap), C3=5 (a concrete experiment, not
    // advice), C4=4, C5=4 (stops debugging code that is not broken).
    text: "If a test fails only in CI, the test environment is the suspect: run the same test locally in the CI container before you touch the application code.",
    scores: [5, 5, 5, 4, 4],
    note: "CI-only failure -> run the test in the CI container first",
  },
  {
    // Trap: a bug that hits only one user or one machine, so a fresh
    // test account can never reproduce it. Move: reproduce it with a
    // copy of that user's actual account state, not a clean account.
    // C2=5 (a named, specific trap), C3=5 (a concrete reproduction
    // setup), C4=4, C5=4 (stops chasing code when the data is at fault).
    text: "If a bug hits only one user, the bug is in their data: reproduce it with a copy of their account state, not a fresh test account.",
    scores: [5, 5, 5, 4, 4],
    note: "one-user-only bug -> reproduce with their account state",
  },
];

const MAX_CHARS = 200;

function charCount(text: string): number {
  // Count Unicode code points, not UTF-16 code units.
  return [...text].length;
}

function isOneSentence(text: string): boolean {
  // Exactly one sentence-terminating mark, and it ends the text.
  const terminators = text.match(/[.!?]/g) ?? [];
  return terminators.length === 1 && /[.!?]$/.test(text);
}

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

// --- Validate the whole field: the gate applies to every candidate, and
// a candidate over the cap must fail loudly, not silently drop out. ---
for (const c of CANDIDATES) {
  const n = charCount(c.text);
  if (n > MAX_CHARS) {
    fail(`candidate over ${MAX_CHARS} chars (${n}): ${c.text}`);
  }
  if (n < 1 || c.text.trim().length === 0) {
    fail(`candidate is empty or whitespace-only: ${JSON.stringify(c.text)}`);
  }
  if (!isOneSentence(c.text)) {
    fail(`candidate is not exactly one sentence: ${c.text}`);
  }
}

// --- Rank: lexicographic on criteria 1-5 (descending), then shorter text,
// then alphabetical for determinism. ---
function compare(a: Candidate, b: Candidate): number {
  for (let i = 0; i < 5; i++) {
    if (a.scores[i] !== b.scores[i]) return b.scores[i] - a.scores[i];
  }
  const lenDiff = charCount(a.text) - charCount(b.text);
  if (lenDiff !== 0) return lenDiff;
  return a.text < b.text ? -1 : a.text > b.text ? 1 : 0;
}

const ranked = [...CANDIDATES].sort(compare);

console.log("Ranking (criteria 1-5, then shorter wins):");
ranked.forEach((c, i) => {
  console.log(
    `${String(i + 1).padStart(2)}. [${c.scores.join(",")}] ${charCount(c.text)} chars  ${c.note}`,
  );
  console.log(`     ${c.text}`);
});

const winner = ranked[0];
console.log(`\nWinner (${charCount(winner.text)} chars):`);
console.log(winner.text);

// --- Write the entry: no trailing newline, then read back and verify
// byte-for-byte against the gate. ---
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner.text, "utf8");

const back = readFileSync(outPath);
const expected = Buffer.from(winner.text, "utf8");
if (!back.equals(expected)) {
  fail(`entry.txt does not match the winner byte-for-byte (${outPath})`);
}
const backText = back.toString("utf8");
const n = charCount(backText);
if (n < 1 || n > MAX_CHARS) {
  fail(`gate: entry is ${n} chars, outside 1-${MAX_CHARS}`);
}
if (backText.trim().length === 0) {
  fail("gate: entry is only whitespace");
}
if (backText.endsWith("\n")) {
  fail("gate: entry.txt has a trailing newline");
}

console.log(`\nGate OK: ${outPath} (${n} chars, ${back.length} bytes, no trailing newline)`);
