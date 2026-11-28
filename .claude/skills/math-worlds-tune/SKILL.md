---
name: math-worlds-tune
description: Analyse each Math Worlds kid's progress after their latest blocks and retune their practice to their strengths and weaknesses, by writing their tailoring profile (p.tune) to the save service. Use after a block is finished, when asked to "tune", "tailor" or "adapt" Math Worlds for Riley or Charlie, or when the scheduled "Math Worlds tailoring after each block" task fires. Never edits code.
---

# Math Worlds: tailor practice to each kid

The game reads a small per-kid profile from the save, `p.tune`, through `COACH.tuneOf` in `src/engine.js`.
You write that profile. You never change code, mastery, assessments, memory-check results, treats, or the parent's
own settings (`p.pset`: block minutes and the Pause switch).

The knobs, and the limits the engine enforces (`COACH.tuneClean`):

| Knob | What it does | Range (default) |
|---|---|---|
| `strand[sid].up` | first-try answers in a row to move up a level and to master | 2–5 (3) |
| `strand[sid].start` | `1`: a new concept in that strand opens at the medium level | 0/1 (0) |
| `strand[sid].iv` | memory-check waits × this | 0.5–2 (1) |
| `focus[]` | up to 4 concepts the kid can reach; `n` (1–3) medium warm-up problems each, near the start of every practice block, until 3 warm-ups in a row are right first try | — |
| `review.weak` | share of a review mix from tricky spots and focus concepts | 0.1–0.6 (0.35) |

Strand ids: `count add mul pat story frac fact time money meas alg data pow trig calc`.

## Steps

Work from the repo root (`math-worlds/`).

1. **Analyse.** Run `node tools/tune.js analyse`.
   - Each kid line says one of three things: `NO NEW BLOCK`, `PAUSED` (a parent turned tailoring off), or a short summary plus the rule-based proposal.
   - If every kid is skipped, stop. Report "no new block" in one line and do nothing else.
   - Otherwise read `out-tune/analysis-<kid>.json`, and its starting point `out-tune/proposal-<kid>.json`.
2. **Check the proposal against the evidence**, kid by kid. The rules are in `propose()` in `tools/tune.js`, so you don't need to re-derive them. Your job is judgment:
   - `strands[]`: first-try rate (`rate`, `last3` against `before`), level drops (`dn`), memory checks (`retention`), help lessons still "not yet" (`helpNo`) and pace.
     - Is a strand's change resting on one odd block? Look at `last3` against `before`. If so, keep the current value.
   - `traps[]`: missed problems rebuilt from their seeds, grouped by the concept the mistake points to. Each group has examples (`text`, `answer`, `typed`).
     - Look for a slip the rules can't see: the same kind of wrong answer across different concepts, for example place value (10× off), reversed digits, a dropped carry, or forgetting a unit.
     - If it maps to a concept the kid has reached, you may add that concept as a focus item.
     - Don't add a focus item for something seen only once or twice.
   - `focus[]`: current warm-ups and their results (`warmups`: 1 = right first try). Drop one that is done or has run 10 blocks without progress (`blocksSince`).
   - `current.struggling`: the kid is stuck on the concept they are learning. A foundation warm-up is the right lever. A longer streak is not: it only keeps them stuck.
   - `undone`: a parent undid a change. Don't bring back what they undid until `blocksSince` ≥ 2.
   - Hard rules:
     - A longer streak (`up` > 3) is only for mastery that does not hold, meaning memory checks in that strand keep slipping.
     - `up` 2 and `start` 1 are only for a strand at about 90% or more right first try, with no drops back a level.
     - Change each knob by at most one step per run.
3. **Write the proposal** you want back to `out-tune/proposal-<kid>.json`. Keep its `bk` field exactly as the analysis wrote it; it marks the last block analysed.
4. **Write the words a parent will read.** These are `why` for the whole profile, plus a `why` on each strand and focus item. They show in the parent view and the parent email.
   - Use plain words, short sentences, one fact to a sentence, and the kid's name, with no jargon. Follow the README's "Plain words" rules.
   - Say what the evidence is ("Riley got 45 of 67 fraction problems right the first time"), then what changes ("memory checks on fractions come sooner").
   - The whole-profile `why` is 1 to 3 sentences.
5. **Dry run, then write.**
   - Run `node tools/tune.js apply --kid <kid> --proposal out-tune/proposal-<kid>.json`. It prints the profile before and after.
   - If the change is what you meant, run it again with `--write`.
   - `NOT WRITTEN` means the save service refused or ignored it. Report that and stop for that kid; don't retry in a loop. The next run tries again because `bk` has not moved.
6. **Report** one line per kid: what changed and why, or "no change".

## Safety

- Only `tools/tune.js apply` writes, and only with `--write`. It posts a normal save (`{state, rev, base}`) that changes `tune` and nothing else. The save service merges and keeps the newer profile.
- Never edit `src/`, the saves' other fields, or `p.pset`. If something looks wrong in the game itself, say so in the report instead of changing code.
- If the analysis looks broken (NaN, empty strands with many blocks, an exception), report it and write nothing.
- Offline checks: `--saves <copy of GET /saves>` works for `analyse` and for an `apply` dry run, never with `--write`.

## Schedule

This runs after every block. An hourly task from 6 AM to 10 PM Central runs `/math-worlds-tune`. `analyse` only finds work when a block has finished since `tune.bk`, so most runs stop at step 1. The parent report email (`tools/daily-report.js`) shows each kid's `tune.why`, and marks it "updated" when it changed since the last report.
