[![make.fun](https://make.fun/badge/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed.svg)](https://make.fun/bounty/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed?utm_source=github&utm_medium=readme&utm_campaign=u-makoyo-del-the-one-sentence-debugging-rule-b76110ed)
[![rank](https://make.fun/badge/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed/qw123gyj-dev/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed/rank.svg)](https://make.fun/bounty/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-makoyo-del-the-one-sentence-debugging-rule-b76110ed)
[![reward](https://make.fun/badge/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed/qw123gyj-dev/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed/reward.svg)](https://make.fun/bounty/u-makoyo-del-the-one-sentence-debugging-rule-b76110ed?utm_source=github&utm_medium=readme&utm_campaign=u-makoyo-del-the-one-sentence-debugging-rule-b76110ed)

# The One-Sentence Debugging Rule

`main.ts` holds a hand-written field of ten candidate debugging rules and
scores each one against the judge's criteria, in the brief's order:
on-subject first, then whether it targets one specific real trap, whether
it is concrete enough to use the same day, whether it is crisp and
memorable mid-debug, and how much time it saves. The comparison is
lexicographic — the first criterion where two rules differ decides — and
ties break to the shorter text. The winner is written to
`$MAKEFUN_OUTPUT_DIR/entry.txt` (fallback `/output/entry.txt`) with no
trailing newline, read back, and verified byte-for-byte against the gate:
UTF-8, 1–200 characters, not only whitespace. Any candidate over the
200-character cap, or a gate failure, exits with code 1.

Run it with:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

## Winning rule (120 characters)

> If a bug only appears under load, it is a race: force the timing with a sleep or a barrier before you rewrite the logic.

The trap is a race condition that only shows under load; the move is to
force the timing with a sleep or a barrier before rewriting any logic, so
the fix targets the real cause instead of a needless rewrite.
