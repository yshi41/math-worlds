# Math Worlds

A math game for the kids, set in the Spelling Worlds worlds. It runs from 2nd to 12th grade. Live at https://yshi41.github.io/math-worlds/

Players (`KIDS` in `src/game.js`): Charlie (4th grade, starts at 4th), Riley (3rd), Patrick (3rd grade, starts at 3rd, home world the Stadium;
Yan, 12/18/2026: "9 years old, 3rd grade, likes football. Set it up the same way as Charlie's"), and Yan as the test
account. A new player also goes in the save service's `KIDS` and `ID_RE` (`worker/src`), which must be redeployed, and
in `tools/daily-report.js` and `tools/tune.js`.

## Concepts, not chapters

The game is a path through 447 concepts. Each concept is one narrow idea or mental-math shortcut, for example
"add 9: add 10, take 1", "×25 is ×100 then ÷4", "squares ending in 5", "8% of 50 = 50% of 8", "slope is rise over run"
or "the power rule". Pattern recognition runs through every grade: skip counting, growing patterns,
odd and even rules, square and triangular numbers, last-digit cycles, sequences, Pascal's triangle and finite differences.
The plan, with every concept's grade and strand, is in [docs/CONCEPTS.md](docs/CONCEPTS.md).

Every answer is typed on an on-screen keypad or a keyboard. The keypad only shows the extra keys a grade needs:
`.`, `/` and `−` come in from 4th to 6th grade, and `r` for remainders.

Fractions are typed the same way every time, and the box shows it as they go (Yan, 11/30/2026: "make it less
ambiguous as to how to input them"). The fraction key shows a stacked fraction and says "fraction", not a bare `/`.
The mixed-number key shows `1` beside a fraction and says "mixed number". When the answer is a fraction, the answer
box starts as an empty stacked fraction. Digits go into the top box until the fraction key is pressed, then into the
bottom box, and the box being filled is lit. The mixed-number key moves what was typed out to the whole-number place.
The hint under the box works an example with pictures of the keys (3, fraction key, 4 → ¾; 1, mixed-number key, 2,
fraction key, 3 → 1⅔). The keyboard still takes `/` and space.

What is typed always shows in the answer box (Yan, 11/26/2026: "sometimes stops allowing inputs in the middle of
question blocks"). The practice screen and the help lesson each have a place for a keypad. A lesson used to leave its
last keypad behind, hidden, and the game found the answer box by its id, which gave it the hidden one. So after any
help lesson or "I have no clue" tutorial, everything typed in practice went into the hidden box: the keys clicked and
Check still worked, but the box on screen stayed empty, on every problem and for whoever played next on that device,
until the page was reloaded. Now there is only ever one keypad in the page (`buildKeypad` in `src/game.js` removes any
other) and it writes to its own box (`KP.box`, read through `kpBox`), never to one looked up by id.

## How a problem reads

Every problem is laid out the same way (`layout` in `src/core.js`), so a child takes it in one line at a time:

- A story goes one short sentence to a line, and the question comes last with a mark beside it.
- A bare sum always looks like a sum: "What is 45 × 9?" and "Work it out: 45 × 9" are both shown as `45 × 9 = ?`.
  A method keeps its name and the sum goes on the next line ("Break it apart on paper:" then `3 × 13 = ?`).
- A sentence that only says how to type the answer ("Type a mixed number or a fraction.") is small print under the
  question. It is not part of the math.
- Long problems are set in a smaller size so the whole problem stays in view.
- No counting chores (Yan, 11/24/2026: "there is no utility in making kids count items on the screen"). A picture never
  makes a kid count a big pile one by one: the numbers are in the text or on the picture (growing-shape steps show their
  dot count, rectangles and rulers are labelled, cube boxes give their size and the top layer's count), a row of
  pictures has at most 10 in groups of 5, tallies come in bundles of 5, a dot plot has at most 4 dots a column and 12 in
  all, a coin problem has at most 8 coins, and a fraction number line is read from the whole number just before the
  dot. `node test/count-scan.js` lists every grade 2-8 picture with more than 10 objects so new ones can be checked.
- One problem, one screen, in every state (Yan, 11/24/2026: "the entire question needs to be on the screen, phone or
  computer, or tablet"): no scrolling while it is asked, after a hint, after a wrong answer, with the answer shown, after
  a right answer, in part 2, and in every step of a help lesson or "I have no clue" tutorial. On a wide screen (900 px
  and up) the keys sit beside the problem; below 900 px the character panel is hidden. `fitQ` in `src/game.js` runs on
  every change in the card (a MutationObserver) and on resize: a long message gets a little smaller (75%), then the
  picture; if worked steps still don't fit they fold under "Show the steps" (opening them fits again); then the text,
  keys and gaps shrink, and last the whole card scales down until it fits. The picture is part of the question, so it
  only shrinks while its words stay readable (`readFloor`: the smallest label stays 9.5 px or more) until the text and
  keys are already compact, and it grows back into any room a later step makes (12/8/2026: before, a picture went to
  half size first, and on a phone clock numbers came out at 6 px and grid numbers at 5 px in 52 concepts). `fitHL` does
  the same for a help-lesson step: tighter gaps and keys (`hf1`), smaller keys (`hf2`), the picture down to its readable
  size, then the words of the problem fold under "The problem" while a step is asked (a tap opens them), then the
  picture to half, and only then the card scales (before 12/8/2026 it only scaled, to 57-74% in 180 concepts on a phone).
  `node test/fit-states.js ../index.html` checks every grade 2-8 concept at every level in all five states on seven
  screens (360×600 and 390×664 and 430×740 phones, 820×1050 and 1180×740 tablets, 1366×657 and 1280×600 laptops): 0
  scroll; it also lists cards scaled under 75% (22, all on the 360×600 phone, smallest 65%, since Check moved away from the keys on 12/15/2026). `node test/fit-help.js
  ../index.html` walks every lesson. `node test/fit-shot.js ../index.html <folder> id/level ...` takes screenshots.

`test/concepts.test.js` holds every concept in grades 2 to 8 to reading limits, over 200 problems a level:

| Grade | Longest sentence | Words in a problem | Sentences |
|-------|------------------|--------------------|-----------|
| 2     | 13 words         | 28                 | 4         |
| 3     | 13 words         | 34                 | 4         |
| 4–5   | 16 words         | 42                 | 5         |
| 6–8   | 20 words         | 50                 | 5         |

Typing notes are not counted. There are no semicolons, no asides in brackets up to 5th grade (say it in a sentence),
and nothing after the question except a typing note: an instruction such as "Round each number to the nearest ten."
comes before the question it belongs to. Stories use one fact to a sentence, the same name each time and no pronouns.

### Plain words a child does not have to work out

Every problem, break-down step and hint in grades 2 to 8 was read and reworded on 11/22/2026 so a child never has to
stop and parse a sentence. The rules that pass set, for anything written from now on:

- One fact to a sentence, told in the order it happens: "Jack had 28 stamps. Jack gave 4 stamps to Ava." not "Jack had
  28 stamps and gave 4 to Ava."
- No "that is": "Ava has 29 more beads than Nora." not "That is 29 more than Nora has."
- The question names exactly what to find, with its unit, in a whole sentence: "How many cups of water are there?" not
  "How many water?"; "How many minutes are in 4 hours?" not "4 hours = how many minutes?"
- The noun is said again where "it", "they" or "them" could lose a child: "How long is the feather?"
- A break-down step stands on its own. It is shown without the main problem's text, so it carries its own numbers
  ("In order, the numbers are 11, 13, 15, 17, 21, 25, 29. Which number is in the middle?" not "The middle number?").
  A step also keeps its problem's picture on screen (`pvis`).
- "Box" only where a box is drawn (□, or the boxes of a pattern). A "?" is "the missing number".
- Seeds still rebuild the same problems: the pass changed words only, never the numbers or the random draws.

### Say it once, and ask what you say

A problem states each thing one time, and every instruction in it is one the answer checks (the 11/22/2026 pass over
grades 2 to 8):

- When the picture is the written sum (columns, a division bracket), the text is only the instruction: "Add in
  columns." above the stack, not "Add in columns: 36 + 47." beside the same sum. The same goes for a price on a tag,
  hops drawn on a line and rules written on a table's rows. `say` keeps the numbers for the narrator of a help lesson
  (problems themselves are no longer read aloud: the speaker button, the "Read questions aloud" setting and the
  automatic reading of above-grade problems were removed 11/22/2026).
- No instruction that is never checked. "Find the mistake", "Find the rule" and "Estimate first" were said but only
  the final answer was typed. They are now either asked (below) or gone.
- One question, not two ("Which pack is the better buy? How much do you save…" is now one question).
- A typing note only says what is really accepted ("Type a mixed number or a fraction.").

`test/concepts.test.js` fails a problem whose picture is a written sum and whose sentences hold numbers, a sentence
said twice, and the unchecked instructions above.

### Two-part problems

A problem can carry a first part (`first: { text, ans, hint }`): part 1 is asked on its own screen with the same
picture, typed and checked, and then the main question is part 2. The problem is right only when both parts are
right. The screen says "Part 1 of 2" and "Part 2 of 2".

- Find the mistake (`a_fixit`, `m_fixit`): part 1 finds it, part 2 fixes it. Part 1 is said the way a child does it:
  "Start with the ones and check each digit. What is the first wrong digit? Type the digit Lily wrote." She types the
  wrong digit just as it is written in the worked answer (no code for its place). Long division starts on the left;
  a long multiplication with a wrong line asks for the first wrong number as written. The wrong digit appears only
  once in the answer, so the typed digit is never ambiguous. Typing what the digit should be gets "That is what the
  digit should be. Type the wrong digit that Lily wrote." A too-big remainder also counts for the division slip it
  shows (`alt`).
- Big numbers in columns (`a_bigcol`): part 1 is the estimate, part 2 the exact answer.
- In practice a wrong part 1 is a miss like any other: a hint and one more try, then the worked answer. A right part 1
  says so and moves on. An assessment or a memory check takes both answers without a word and judges them together;
  Back in part 2 returns to part 1.
- The parent view shows both answers and what she typed for each ("5, then 442"; "part 1: 6" for a miss in part 1).
- `text` and `ans` stay a whole problem by themselves, for the places that ask one question (print sheets, lessons,
  break-down steps).

## A concept's lesson: pictures and short lines

A new concept opens on its lesson page: "The trick", then "Watch one" (a worked example, one step at a time). The
trick is a picture first and words second (Yan, 12/6/2026: "use more diagrams then long sentences. break down long
sentences into easy to follow phrases"):

**A new level opens on the lesson page too** (17.0; Yan, 12/30/2026: "these little tricks should be taught as they are
introduced"). Before 17.0 the lesson page came once, with a level 1 example; levels 2 and 3 just started ("The
problems get a little harder now"), so a new step such as carrying was first met in a problem. Now the first time she
reaches level 2 or 3 of a concept, the level-up note says "Next: watch one at the new level", and the lesson page
comes back before the next problem: the trick, then "Watch one at level 2", a worked example at that level, stepped
through with Next step, and **Keep going**, which goes back into the same round. Once per kid and level (`ls` on the
concept's record, set when she presses Start or Keep going); the page is always one tap away on the map. A round
picked up again on a level she has not watched opens on the page as well. Not while she masters a slipped concept
again (its page already opened when it slipped), and not for a mastered concept. A concept that starts above level
1 (a placement check found the medium problem right) shows its example at the level it starts on.
Opened inside a round, the page always has Keep going, even if a memory check has locked the concept since.
`node test/level-lesson-shots.js <folder> [id ...]` plays level 1 of a concept with the stand-in save service and
photographs the page that opens level 2 on two phone sizes; `test/test.js` walks a concept through all three levels.

- Every concept has `trick` lines and a `pic` where it is defined. `trick: ['9 is 1 less than 10', 'Add 10 first',
  'Then take 1 away', '#46 + 9 = 55']`: one short phrase to a line (at most 8 words, one idea, no second clause), and a
  line starting with `#` is one line of math, shown big on its own. `tip` is made from the lines (`trickText` in
  `src/core.js`) for the narrator, the print sheet and the lesson inside a help lesson.
- `pic` draws the trick with the same numbers, above the lines: a chain of boxes joined by labelled arrows
  (`flowHTML('46 + 9', [['add 10', '56'], ['take 1', '55']])`), a break-apart tree (`splitHTML('347', ['300', '40',
  '7'], {op: '+'})`), or any of the problem pictures (hops on a number line, blocks, fraction bars, graphs).
- The worked steps of "Watch one", of the video lesson and of the help lessons are cut into lines as they are shown
  (`stepHTML` in `src/game.js`): one sentence to a line, and "Add the hops: 2 + 30 + 6 = 38." becomes the phrase, then
  the sum on a line of its own. The problems and practice feedback are not changed.
- The answer line above or below worked steps ("The answer is …", "Answer: …", the worksheet key) writes a fraction
  the way the steps end with it (`ansShow` in `src/core.js`): 4/6 + 5/6 shows 9/6, not 3/2, when the steps reach 9/6.
  A fraction that must be in lowest terms, a whole number, or steps that name none of the forms show as `ansText`
  does; any form is right when typed. Up to 7th grade for now (Yan, 12/8/2026: "leave the existing stuff, but only
  update to 7th grade").
- The video lesson shows the trick's picture, then says and shows one line at a time.
- `node test/concepts.test.js --trick` (on with `--strict`) fails a concept with no trick lines or picture, a phrase
  over 8 words or joining two ideas, a math line over 30 characters, or a picture that does not draw.
  `node test/lesson-shots.js <folder> id ...` takes phone screenshots of lesson pages.

## In your head, or pencil and paper

Every problem carries a mode strip at the top of the card: **In your head** (blue, a thought bubble, "No pencil
needed") or **Pencil and paper** (warm paper color, a pencil, "Work it out on paper, then type your answer"). The card's
top edge takes the same color, the strip pops when the mode changes from one problem to the next, a pencil-and-paper
round starts with one screen asking for pencil and paper, and the map's "Up next" line and each concept's page say the
mode too.

The rule: in your head is a fact (the tables to 12 × 12, also with zeros on the end), reading a picture, a clock or
a graph, or a step anyone would call mental math: add or take away one digit or a round number, two digits and two
digits, double, halve, shift the zeros, the friend of 100, round and adjust (598 + 51 = 600 + 49), two digits times
one digit (23 × 4, 21 × 9, 48 × 5); at most three moves and one number to hold.
Pencil and paper is a written method, two or more results to keep and put together, a list to put in order or count,
or numbers too big to hold; a word problem is always paper (draw it or write the number sentence).

In your head must mean in your head. Yan, 12/30/2026: "some of the mental math questions are not mental math
questions. For exampled 55 x 11 is not a mental math question.", then "928 x 11 is not mental math, that' sstupid".
Both came from Times 11 with carrying (`m_x11big`), in your head at every level until then. The rule since 17.0
(16.8, the same day, still kept products whose digits "write themselves", such as 43 × 11 and 35 × 35):
- **a product or square that is only quick when you know its trick is not mental math.** The trick is taught, and the
  work goes on paper. So nothing bare of this kind is in your head: two digits times two digits (43 × 11, 16 × 25,
  96 × 99, 43 × 37, 12 × 17), three digits times anything (928 × 11, 842 × 101, 40 × 125), a square past 12 × 12
  (35², 47²), a cube root of a big cube, 666 ÷ 37. Round numbers are facts with zeros: 40 × 70 and 25 × 20 stay;
- paper too: three digits plus or minus two or three digits when a column carries and no rounding removes the carry,
  two results added with a carry (24 × 15 = 240 + 120), more than three moves, and counting or listing (all the
  factors of 96, the sum 1 + 2 + … + 28);
- 124 levels in 69 concepts moved to paper since 16.7 (667 levels are still in your head, of 791). Nothing about how
  a problem is drawn changed, only its label, so a saved round, an unfinished block and a mistakes list still hold
  the same problems, steps, hints and answers (53,640 problems made from the same seeds in 16.7 and 17.0: none
  differs);
- whole concepts on paper now (20): Times 11 with carrying, Times 15, Times 101, 37 × 3 = 111, Times 125, Times 75,
  Teens times teens, Same tens and ones make 10, Two numbers ending in 1, Criss-cross multiplying, Numbers near 100,
  Around a middle, Squares ending in 5, Squares near a known square, Squares from 41 to 59, Add a long list,
  Divisible by 8, Cube roots of big cubes, Density, Predict from a sample;
- kept in your head, and why: ×9 as ×10 take one away, ×4 and ×8 by doubling, ×5 as half of ×10, ×50 and Double and
  half with one digit (two digits times one digit, one or two easy moves); Add 9, Add 99, Round and adjust,
  Same-difference, Take away from 100 (rounding moves, the mental strategies the Common Core names); last digits,
  remainders, odd or even and estimates that show 84 × 52 but never ask for the product; "30 × 30 = 900, use it to
  find 31 × 31" (two additions); Difference of squares in Algebra 1 (`x_diffsq`, 87 × 93 = 90² − 3², whose own text
  says "Work it out in your head");
- where one level holds both kinds (6 concepts), `C.heavy({...})` at the end of `z_modes.js` looks at the problem's
  own numbers: 4 × 25 in your head and 16 × 25 on paper (`m_x25`), 8 × 35 and 25 × 14 (`m_dblhalf`), 7 × 8 and
  18 × 19 (`m_gaps10`), 1,005 − 985 and 502 − 279, half of 370 and half of 316, 285 − ? = 242 and 226 − ? = 51.
  Such a concept's page says "Pencil and paper when it gets harder. Each problem says which.";
- a concept that is on paper at all three levels is paced and printed as a paper concept (fewer problems in a block,
  room to show work on the practice sheet);
- `test/answers.test.js` fails if a bare two-digit times two-digit problem, a three-digit times anything, or a square
  past 12 × 12 is in your head anywhere.
No long adding (Yan, 12/16/2026: "don't do too much super tedious problems like making her add 6 numbers in her
head. These are not productive questions"): a problem never asks her to add more than 4 numbers in her head or 5 on
paper. Add a list fast is one friendly pair and one more number at the easy level, then two friendly pairs; numbers
close together, a mean and mean absolute deviation stop at 4 in her head and 5 on paper.
A concept is one or the other (`paper: true` where it is defined) unless `src/concepts/z_modes.js` gives it a letter
for each level: `t_ampm: 'hpp'` is in your head at the easy level and on paper at the medium and hard levels.
A maker can also set `paper` on one problem, and `C.heavy` (above) decides problem by problem.

## Common Core, plus extras

Every concept is mapped to the Common Core math standards it practises, at the grade where Common Core puts it
(high school by course: Algebra 1 = 9, Geometry = 10, Algebra 2 = 11, Precalculus = 12). Every standard a
typed-answer game can practise, from grade 2 through the advanced (+) high school standards, has at least one concept.
Standards that need drawing, constructing, proofs or explaining are listed as pencil-and-paper or conversation work.
[docs/STANDARDS.md](docs/STANDARDS.md) lists every standard with its concepts; `node test/standards.test.js --strict --write`
checks the coverage and regenerates it.

On top of that, 64 extras go beyond the Common Core: mental shortcuts such as 43 × 47 = 2021, ×125, squares near 50,
cube roots from the last digit, casting out nines and the 142857 cycle, plus patterns like Fibonacci and last-digit
cycles. Extras are marked ★ on the map and their pages. They sit on the path and need what comes before them, but a
Common Core concept never waits on an extra, and the placement check only tests Common Core concepts.

**Trick skills with a Common Core code** (17.0). Eight shortcut skills carry a Common Core code (4.NBT.B.5 and
5.NBT.B.6) but are one narrow trick each: ×5 is ×10 then half, Double and half, ×25, Times 9, 99 and 999, Divide by 5
and by 25, Times 15, Times 11 with carrying, Teens times teens (`C.shortcuts([...])` at the end of
`src/concepts/z_modes.js`; the flag is `shortcut`). Until 17.0 the placement check asked them cold: a medium and a
hard problem of Times 11 with carrying is a 55 × 11 and a 928 × 11, with no lesson before it, and passing marked the
trick known without it ever being taught. Now they count as extras (★): a check never asks one (when its search lands
on one it moves to the nearest other concept, `land` in `src/engine.js`), a check or a starting grade never marks
one known, and a Common Core concept never waits on one. Each is taught by its lesson page when the path reaches it.
They keep their place in the strand's list, so a check saved before 17.0 still points at the same concepts. A trick
skill that an earlier check marked known stays marked (nothing is taken away), but a memory check, an earlier-grade
spot check and the review mix never ask it cold; once she has practised it, it is checked like any other. The other
64 extras were already handled this way.

## Mastery

Each concept has three levels: easy, medium and hard. Three first-try answers in a row with no hint move up a level.
Three in a row at the hard level masters the concept, and the game moves on to the next concept on the path. Two misses
at a level move back down one. A hinted answer never counts toward moving up, so after 3 right with a hint in a row (`hr` on
the concept, `HINT_RUN`) the next problem has no Hint button and says "Try this one on your own!" (Charlie, 12/6/2026,
tapped Hint on almost every problem and did 54 medium Add a list fast problems in one block without moving up). A round is 10 problems on one concept. The path never moves past a concept until it is
mastered. Tailoring (below) can make the streak 2 in a strand a kid is strong in, or 4 to 5 in one where mastery does
not hold.

## Practice blocks

Practice comes in blocks planned at about 20 minutes, or the length a parent sets for each kid in the parent view's
**Practice blocks** card: a slider from 5 to 60 minutes in steps of 5 (`p.pset.bmin`, `COACH.bminOf`; Yan, 11/28/2026).
It applies from the next block (each block keeps the minutes it started with, `blk.bmin`), the map says "About N
minutes", and the parent email gives the next block's size and minutes. Assessment blocks stay at about 20 minutes. A
block is a number of problems (3 up to 4 a minute, so 80 at 20 minutes), set when it starts (`COACH.blockGoal`): the
minutes divided by how long one problem on her current concept takes an average kid (about 45 s in her head, 100 s on
paper, 115 s for a word problem), times her pace. The summary's "Next block: about N problems" is worked out with the
block just finished in her history, so it is the size the next block really gets, and it only gives a reason ("you
worked fast", "this one took longer than planned") when the block's time against its planned minutes bears it out: a
next block can also be smaller because the next concept is a written one. No clock ever ends a block: each round is sized to the problems
left (up to 10, at least 4 unless fewer are left), and the block ends with the round that finishes them, with a
summary that says how big the next block will be. Another block can be started from the map. The block lives in the
online save. A block keeps up to 300 problems, and the block history keeps the problems of the newest blocks, 1500 in
all, so long blocks never push a save past the save service's 200 KB (every block is also in the block archive).

**Done today** (Yan, 12/24/2026: "the tiles should have an indicator if it has been done that day"). Each tile in Up
next on the map gets a small green "✓ Done today" tag, per kid, until midnight her time: Today's practice when a block
was finished today, Review mix when a review mix was finished (not stopped) today, Times tables and Long division when
a session of either was finished today (`tilesDone`). The Today's practice tile also says when she last finished a
whole block (Yan, 12/24/2026: "Put the last date that the kid finished an actual block"): "Last full block: today",
"yesterday" or "Tue, Dec 22" (`lastFullBlock`). A block stopped part way does not count (every saved block is marked
`partial` or not), and with no finished block it says nothing. A finished review mix is counted as `rv` in the day's log, which
the save service already merges across devices, so the worker did not change. The top tile carries its tag and date only
while it is the practice tile: not while it says "Go over your mistakes" or is an assessment. A map left open past
midnight is drawn again for the new day (`hubDay`, checked every 30 seconds and when the page comes back into view),
so "Done today" never carries into the next morning. The four tiles have a fixed corner (26 px), not a full pill: with
the two extra lines the round ends grew and cut into the title and the tag on a phone.

A block runs straight through (11/23/2026). The end of a round or of a concept is not a stop: when a concept is
mastered its last problem says so ("Concept mastered", confetti, the button reads **Keep going**) and the next thing
starts at once, whether more of the same concept, the next concept (a new one still opens on its short lesson), or a
memory check. The streak, the "pencil and paper ready" tap and the way of working carry over (`CARRY` in
`src/game.js`). The results screen comes once, at the end of the block, and shows the whole block: right first try,
best streak, treats earned, the tricky spots found and how each idea of its memory checks did (`runsOn` and
`finishRound`). Still a stop: a round she ends herself with Stop, a tricky-spot or test-out round, and a memory check
that went by too fast to count, whose note she needs to read.

Calibration is constant (Yan, 11/24/2026, after Riley's blocks ended in about 7 minutes). A block's time (`blk.el`)
is the real time from its start to her last answer, lesson screens, feedback and help lessons included, with any gap
over 3 minutes counted as 3 (a walk-away is not her pace). Her pace is that time over an average kid's time for the
same problems, taken from her last 5 blocks with the newest counting most (`COACH.calPace`; blocks from before 11/24
are read from their saved problems). A block keeps the number of problems it started with (Yan, 12/21/2026: "just
alter the length of questions for the next block instead of doing it in real time"; until then a block going fast
grew at the end of a round, so the problems-left count jumped up, Charlie 33 to 73 and Riley 20 to 58 that morning).
A block she went through fast makes the next block bigger; one that ran long, because the concept was hard or she
needed break-downs, hints or a help lesson, makes the next block smaller, and a harder concept (written methods, word
problems) gets fewer problems. The parent view lists her last blocks in minutes. Finished blocks are kept in `bhist`.

What the block does next depends on how the kid is doing:

- A memory check at the start of each block (3 due concepts, 4 when 6 or more are due) and a short one (2) after each
  concept is mastered, at most 6 concepts a block and none when fewer than 6 problems are left. One or two of them are
  earlier-grade concepts that are only assumed (see Earlier-grade spot checks below), at most 2 a block.
- When she is struggling with the concept she is learning (under 60% right after 8 tries, or she dropped a level), the
  concepts it is built on are checked, even before they are due (each at most every 3 days).
- After the opening memory check, a short warm-up on her focus concepts when her tailoring profile has any (below).
- Levels, tricky spots, break-downs and help lessons adapt within each round, as below.

## Times tables

A drill of its own for 1 × 1 up to 10 × 10 (Yan, 12/5/2026: "Math world needs to have a multiplication mode for 1 x 1
up to 10 x 10"), from the **Times tables** button on the map. It is outside the practice blocks: it does not count
toward a block, the path or the parent email. She picks the tables (any of 1 to 10, or All) and 10, 20 or 30 facts,
then types each answer on the keypad; the clock runs at the top. 7 × 8 and 8 × 7 are one fact, shown either way round.
A miss shows the fact, she types the right answer to go on, and the fact comes back 3 facts later (twice at most). The
results give right first try, the time, seconds a fact, a new best time for the same tables and length when all are
right, and the facts to practice.

Each fact is kept in the save (`tt.f`, key `7x8`, smaller number first): right first try, missed, right first try in a
row, and how long the last right one took. A fact is **fast** after 3 right first try in a row, the last in 5 seconds
or less; **learning** when the last was right; **tricky** when the last was missed. Facts that are not fast come up more
(tricky most). The picker shows the 10 × 10 chart colored that way, and the parent view has the same chart with the last
5 drills (`tt.h`, the last 30 kept). Two devices' saves keep the newer copy of each fact and the drills from both
(`mergeTT` in `worker/src/logic.mjs`), and a reset to the latest assessment leaves them alone
(`COACH.resetToAssessment` carries them over). A drill is saved when it ends or is left, and at most every 20 seconds
while it runs (`ttSave`): a save after every fact would send the whole save every 2 or 3 seconds, and a quarter of an
hour of drilling would push every older copy out of the save service's history of 300 saves. `node test/tt.js
../index.html [folder]` plays a drill with real taps on a phone and a laptop.

**Pyramids** (Yan, 12/5/2026: "a mode to have kids fill in the multiplication pyramid"): the picker's other choice. A
pyramid has three rows of bricks, and each brick is the two bricks under it multiplied. The middle bricks are at most
10, so every step is a fact up to 10 × 10; pyramids whose steps use the picked tables, and not × 1, come up most, and
the same pyramid never comes twice in a row. **Build up** gives the bottom row. **Missing bricks** gives 3 bricks
anywhere, at least one found by dividing ("Which number times 4 makes 20?"). 3, 5 or 8 pyramids. Typing goes straight
into the lit brick, the two bricks it comes from are outlined, and any brick that can be worked out can be tapped
(one that can't yet says "Fill in a brick next to it first"). A miss says how to find the brick; a second miss gives
the answer to type. Each brick counts for its fact on the chart, and the drill is saved with `kind: 'pyr'`, `pk` and
`bricks`. `node test/tt-pyr.js ../index.html [folder]` plays both kinds with real taps on a phone and a laptop.

## Long division, step by step

Its own button on the map (Yan, 12/5/2026: "Make a mode to teach long division. It should do a continuous step-by-step
long division problem that scrolls down as the kids work. It should really hold their hand a lot in the beginning and
then progressively give fewer clues as they master the steps. If they get confused, it should revert back to the
handholding. Make several levels of handholding", and "Explain using diagrams and arrows when possible"). Outside the
practice blocks, like Times tables. Sessions of 4 problems. None of the last 8 problems comes again (this session and
the one before), and in kind 1 every problem is as likely as any other.

The problem is written the way it is on paper and grows down the screen as she works: Divide (the digit on top),
Multiply (written under), Subtract, Bring down, and round again, then the answer with its remainder and a check by
multiplying. The divisor, the number and the answer so far stay pinned at the top while the work scrolls under them,
and the keypad stays below (beside it from 900 px). Typing goes straight into the lit place on the paper. The top bar
names the problem the way she knows it ("75 ÷ 4" under "Problem 1 of 4"), so the bracket on the paper reads as a
division from the first step. The start page shows the four steps going round as a loop of four boxes, two to a row
(Dad, Mom, Sister, Brother), and the kinds of problems.

Four help levels for the whole problem (`p.ld.lv`):

1. **Lots of help**: the question in words ("How many 4s fit in 15?"; the first one says where to begin, "Start on
   the left." or "4 doesn't fit in 1, so start with 15."), a hint broken into short lines with a picture
   (Yan, 12/6/2026: "break that down and make it more clear": Divide is "Hop by 4s from 0", "Green hops stop at 15 or
   before", "The last number is how many fit"; Multiply "The 3 on top means 3 groups of 4", "Skip count by 4s", "Write the last
   one in the box", and for 1 on top "The 1 on top means 1 group of 4", "Write how many that is in the box"; Subtract
   has the sum as its question, "15 − 12 = ?", then "Count the hops from 12 up to 15", "What is left is less than 4";
   Bring down "Follow the arrow down from 75", "Write that digit beside the 3", "Together they make the next
   number"), arrows on the paper, the
   numbers being used lit up, the step names, and labels on the answer and on what is left over. The pictures: Divide,
   hops of the divisor on a number line from 0, green while they land on the number or before it and red past it, each
   green hop with its number (the last number is how many fit); Multiply, that many groups of dots with the running
   total under each but the last (an area model split into tens and ones for a 2-digit divisor); Subtract, counting up
   on an open number line (one numbered hop at a time up to 10, else to the next ten, the tens, then the ones, with
   each hop's size). The arrows: from the digit on top and from the divisor to the product, and from the next digit
   down to its place.
2. **Some help**: the question in words, the numbers lit up, and the step names.
3. **A little help**: the step names and the lit place to type.
4. **On your own**: a dashed box where the next number goes, nothing else.

A problem with no mistakes moves the help down one level. A miss moves it up one level at once and explains with a
picture of her own answer, every hop of hers numbered ("3 hops of 3 reach 9, past 6"); a second miss in a row goes back
to lots of help and works the step out to copy, in short lines ("3 × 4 = 12: fits in 15", "4 × 4 = 16: too big", "So 3
4s fit. Type 3"), with the picture of the hops that fit for a Divide. One box at a time: while what went wrong or the
worked step is showing, the general hint steps aside. Help (top right) moves it up one level too, or works the step out at level 1; a step left alone 40
seconds on levels 3 and 4 makes Help pulse. Using Help or missing means the problem does not count as no mistakes.
Two problems in a row with no mistakes at a little help or on her own move her to the next kind (`p.ld.un`; until
12/6/2026 it took two on her own, and Riley went round kind 1 again and again), which starts with some help
(lots for the first 2-digit divisors):

1. Two-digit numbers, each step even (84 ÷ 4)
2. Carry the leftover down (72 ÷ 3)
3. A remainder at the end (75 ÷ 4)
4. Start with two digits (157 ÷ 4)
5. Three-digit numbers (745 ÷ 3)
6. Zeros in the answer (612 ÷ 6)
7. Four-digit numbers
8. Two-digit divisors, first steps (364 ÷ 14)
9. Two-digit divisors (2,915 ÷ 37; at level 2 the question says to round 37 to 40 to guess)

The work moves up a whole line at a time (`ldScroll`), so a line is in full view or out of it, never half under the
pinned rows. As many of the last lines as fit stay in view with the note under them. The lines a step works with come
before its picture: the number being divided down to the place to type (Divide, Multiply, Subtract), and for Bring down
and the answer the line above too, so the arrow has room. On a phone up to 700 px tall the note sits a little tighter
and the keys are 40 px, and when those lines and the note are still taller than the view the picture gets smaller (to
three quarters at most) before a line is given up. Hints are two lines at most on a phone and never point at a line that
may have scrolled away ("Write it in the box").

**Clarity pass (Yan, 12/8/2026: "go over the long division tutorial and see if there's any way to make it more
clear").** Every step was walked on a phone, with and without misses, and read as a kid sees it. What it found and
changed:

- On a phone, Subtract with lots of help showed a box hanging under the pinned rows: the two numbers to subtract had
  scrolled away to make room for the hint (also the number being divided after a miss on Divide, and what is left over
  after a miss on the answer). Now those lines stay (above). The Subtract hint lost its first line, which said the
  question again, and its picture lost the empty band above the hops.
- After a miss there were two boxes, what went wrong and under it the same general hint again, cut off at the bottom.
  Now one box.
- Counting chores: up to 9 hops to count for Divide and up to 10 for Subtract. Each hop now carries its number, and
  the Divide hint ends "The last number is how many fit" where it said "Count the green hops".
- "Follow the arrow" after a miss on Bring down pointed at an arrow that had no room to be drawn. It is drawn now.
- Nothing said where to begin, or that the bracket is the division she was given: "Start on the left." on the first
  Divide, and the problem named in the top bar.
- With 1 on top, Multiply said to skip count and "write the last one". It now asks how many 1 group is.
- The four steps on the start page were one row of four boxes with 9 px words. Now a loop, two to a row.

Colored text and thin lines on these screens use `--accent-ink` and the `--sky-ink`, `--good-ink` and `--bad-ink`
tints (the plain colors are button colors, too dark on a dark page), and sentences are regular weight like the rest
of the game.

Kinds already done can be practiced again from the start page; coming in from the map it opens on the kind she has
reached. The save keeps `ld` = kinds unlocked, help level, problems in a row on her own, the last 30 sessions
(problems, no mistakes, time, misses by step) and when it changed; the copy changed last wins across devices, and a
reset to the latest assessment leaves it alone. The parent view shows the kind, the help level and the last 5 sessions
with the step missed most (the Times tables and Long division cards show before the placement check is done too).

Tests (all against the stand-in save service; each takes a web address in place of `../index.html` to play the
deployed page):

- `node test/ld.js ../index.html [folder] [--quick] [--views=phoneS,laptop]`: 300 problems of every kind (right
  answers, each kind what it says); a session with real taps on a phone and a laptop (every help level, two misses in
  a row, a miss on her own, Help, moving to the next kind; the first Divide says where to begin, the top bar names the
  problem, the numbered hops end on the answer for Divide and for Subtract, a miss shows one box with her own hops
  numbered, a second miss the worked step with its picture); then every kind at the most and the least help with a
  miss in each, on the seven screen sizes, light and dark by turns: the keys and Check on the screen, the place to
  type, the question and what went wrong in view, the numbers the step works with in view before and after a miss, one
  box at a time, the bring-down arrow drawn, no line half hidden, the work no wider than its card, the page never
  scrolling. It reports how often the end of the note was below the view (0 on every screen) and how often the picture
  was made smaller (only on the 360×600 phone, to about 86% at the smallest).
- `node test/modes-misc.js ../index.html`: damaged times-table and long-division data in a save; keyboard only;
  two devices with one kid (a drill on one, long division on the other, a save arriving mid-drill); the parent's
  reset; a reload; fast and tricky facts on the chart; pyramids for every choice of tables; Help, the 40-second nudge,
  the last kind, a session's results, a new player.
- `node test/mode-shots.js <folder> [light|dark] [phoneS|phone|tablet|laptop]`: screenshots of the map, the pickers,
  a drill, pyramids, each help level and the parent cards, for a look by eye.

## Tailoring: each kid's own practice rules

After every block a Claude skill, `math-worlds-tune` (`.claude/skills/math-worlds-tune/SKILL.md`, with
`tools/tune.js`), looks at how each kid is doing and writes a small profile into their save (`p.tune`; Yan,
11/28/2026: "analyse the children's progress and update the question engine ... adaptive for each individual
player"). The engine reads it only through `COACH.tuneOf`, which holds every value to its limits (`COACH.tuneClean`),
so a bad write cannot break play. The profile never marks anything mastered or not mastered, and never changes
assessments or how a memory check is judged. Its knobs:

| Knob | Effect | Range (usual) |
|---|---|---|
| `strand[sid].up` | first-try answers in a row to move up a level and to master (`record`) | 2–5 (3) |
| `strand[sid].start` | a new concept in the strand opens at the medium level (`openLevel`) | 0/1 (0) |
| `strand[sid].iv` | memory-check waits × this (`waitFor`), never under half a day | 0.5–2 (1) |
| `focus` | up to 4 concepts she can reach. Each gets 1–3 medium warm-up problems in every practice block, after the opening memory check, at most 6 problems and a quarter of the block (`warmPick`). This runs until 3 warm-ups in a row are right first try (`focusLive`) | none |
| `review.weak` | share of a review mix from tricky spots and focus concepts | 0.1–0.6 (0.35) |

A warm-up round (`startWarm`) works like practice: hints, a second try, the worked answer and break-down steps. Its
problems count toward the block and are kept as `w` (warm-up in the parent's block review). It never changes a
concept's level, and fixes a tricky spot like tricky-spot practice does.

The rules behind the proposal (`propose` in `tools/tune.js`) need at least 12 problems in a strand and 6 new ones since
the last change, and they move a knob one step at a time:

- **Strong:** 90% or more right first try, no drops back a level, and memory checks holding. The streak becomes 2. New
  concepts open at medium once 2 in the strand were mastered in practice. Memory checks wait 1.5 times as long.
- **Hard while learning:** under 65% right first try, 3 or more drops with under 80% right, or a help lesson that ended
  in "not yet". She gets support, not a higher bar: memory checks come sooner (0.6), and the foundations get warm-ups.
  A longer streak at 65% would only keep her stuck and dropping levels.
- **Mastery not holding:** 30% or more of the strand's memory checks slipped. The streak becomes 4, then 5, and checks
  come sooner.
- **Focus:** concepts that her first-try misses point to (each missed problem is rebuilt from its seed and run through
  `COACH.diagnose`), from at least 3 misses on other concepts, plus a mastered foundation of a concept she is stuck on.
  Never the concept she is learning.
- **Review mixes:** half from tricky spots when 3 or more are open.

Claude reads the analysis (the strand numbers, the rebuilt mistakes with what she typed, warm-up results, help lessons)
before writing. It checks each change against the evidence, may add a focus for a slip the rules miss, and writes
the plain-word reasons a parent sees. `tools/tune.js analyse` skips a kid with no block finished since the profile's
`bk` (the last block analysed). `apply` keeps the replaced profile as `prev` and posts it as a normal save; the save
service keeps whichever `tune` (and `pset`) was changed last (`logic.mjs`).

The parent view's **Tailored for** card lists what is adjusted and why, and has two buttons:

- **Undo last change** (two taps) puts back the profile from before. It keeps the undone one as `undo`, and the rules
  hold that back for 2 blocks.
- **Pause tailoring** (`pset.off`) gives the kid the usual rules until it is turned back on.

The parent email has a Tailoring line for each kid, marked "updated" when it changed since the last report. A Claude
scheduled task, "Math Worlds tailoring after each block", runs `/math-worlds-tune` every hour from 6 AM to 10 PM Central.

## Going over mistakes

At the end of every block, practice or assessment, she goes over each problem she got wrong before anything else
(`startTut` in `src/game.js`). The results screen offers only **Go over my mistakes (N)**: the map, the next block and
the next assessment block all wait until it is done, and starting a block from the map opens it first. Each mistake
shows the same problem again, what she answered and the right answer, and the worked shortcut. Then come the problem's
break-down steps, which she answers one at a time with the usual hints and second-try help. In a practice block the
mistakes are problems missed twice and memory-check problems missed or not remembered. In an assessment block they are
the wrong answers, not the ones she said she hasn't learned yet, and not parts she went through too fast (those are
asked again). At most 8, the latest. The list is kept in the save (`tut`: items with concept, level, seed and what she
typed, `i` the one she is on, `done`), so closing the game doesn't skip it, and it picks up at the problem she was on.

**More like it (Yan, 11/29/2026: "make them do a couple extra to reinforce the concept").** The mistakes on one concept
sit together, and after the last of them come new problems on that concept at the same level, badged "More practice",
until 2 are right on the first try, at most 4 (`TUT_MORE`, `TUT_MORE_MAX`, `tutMore`, `moreDone`). They work like
practice: a hint, a second try, the worked answer and its break-down steps. They count in the day's problems and fix a
tricky spot like a warm-up does, but never change a concept's level or the block, and a tricky spot found in them goes to
the map instead of the end of the review. Picking up part way through them goes straight back to them (`tut.ph`, with
`xn` extras done and `xo` right first try).

It can't be stepped around: Stop keeps the rest for later (it used to count them all as gone over), the map's top card
becomes **Go over your mistakes**, and every way into practice (a block, a concept, a review mix, a tricky spot, a
test-out, an assessment) opens it first. A block left part way on an earlier day has its mistakes gone over too, when
the next block starts.

## Memory checks

Every concept mastered in the game is checked again 1, 3, 9, 27 and 81 days after it is mastered, then every 81 days.
A check is two problems per concept, medium then hard, mixed with the other
concepts being checked, with no hints and no feedback until the end, like an assessment. Both right: it held, and the
next check waits three times as long. One right: wobbly, checked again tomorrow; wobbly twice counts as slipped. None
right: slipped. A slipped concept stops counting as mastered (the parent report and grade level drop with it), goes back
on the path ahead of anything new, opens on its lesson again, and has to be mastered again from the medium level (or
the easy level if both were wrong). In the save it keeps `m` (first mastered, which the save service never drops) and
gets `lx` (when it slipped); mastering it again clears `lx` and sets `rm`.

A check answered faster than anyone can read it (under 7 seconds a problem on average) was tapped through. It does
not count: nothing changes, the results say "Too fast to count", the parent view and the parent report email note it, and the
same concepts come back in a later block.

### Earlier-grade spot checks

Some concepts count as mastered without ever being practised in the game: those a placement check or assessment
placed, and everything below the grade a kid is set to start at. They are assumed, not proven, so they are audited now
and then rather than all at once (`COACH.earlyPick`):

- at most 2 in a practice block (one or two as the block opens, one more after a concept is mastered), starting the
  day after they were placed;
- the strand checked least so far goes first, and within it the most advanced concept, so the checks work down from
  the kid's grade;
- both problems right: the idea has lasted. Its next check waits 27 days, and it vouches for the concept just before
  it in the strand, which waits 81 days;
- one right: wobbly, checked again tomorrow, as usual;
- none right: it goes back on the path to be mastered again, and the concepts it is built on are checked next, to
  find where the gap starts.

For a kid who starts at 4th grade that is 88 concepts, covered in about 27 blocks if they all hold. The parent view's
Memory checks card says how many are checked, vouched for and left.

The path goes grade by grade and takes the strands in turn. Within a strand each concept needs the one before it.
Some concepts also need one from another strand: making change needs counting up, and fractions of a number need
dividing. Any locked concept can be tested out of by getting 5 hard problems right in a row.

## Placement check

The first time a kid plays, a placement check runs a binary search in every strand that has concepts up to one grade
above the kid's grade. Each concept it tests asks a medium problem and a hard problem: both right moves up, a miss moves
down. The search starts near the kid's grade (Riley and Patrick are in 3rd grade, Charlie in 4th). Concepts below where each
strand settles are marked mastered, and spot-checked a couple at a time from the next day on. A concept whose medium problem was
right but whose hard problem was missed starts at level 2. The check saves as it goes and can be redone from Settings.

**Two presses, and Back.** Check and "I haven't learned this yet" (or "I don't remember" in a memory check) take two
presses: the first lights the button up and says "Tap again", and a second press within 4 seconds goes ahead (Enter
works the same way). Every Check in the game works this way (Yan, 12/15/2026: "always do double tap to enter an
answer"): practice, memory checks, assessments, going over mistakes, help-lesson and "I have no clue" steps, Times
tables (facts and pyramid bricks) and Long division. The second press only counts for the same question
(`armed(id, label, question)` in `src/game.js`), and the lit button goes out when the question or screen changes.
Check also sits well away from the keys (Yan, 12/15/2026: "move the check button away from the keypad"): below the
keypad with a gap of about one key (`--chk-gap`, `.chk-row`; smaller when `fitQ` has to shrink the card), never
beside or right under 0 and ⌫. In Long division it is no longer the tall column beside the keys, and in Times tables
it is no longer the full width. Long division and the pyramids have a smaller gap, and on a phone Long division
hides the Divide/Multiply/Subtract/Bring down chips (the work already shows the step) and has shorter keys, so the
work above keeps its room. In an assessment or a memory check, **← Back** undoes the last answer and asks that question
again, as many questions back as the round has gone (`goBack` in `src/game.js`; the undo restores the assessment's
search, the concept's record, the daily log, the block and the treats). Practice rounds show right or wrong at once,
so they have no Back.

The placement check and the assessments a parent starts never say right or wrong as they go. Every answer gets the
same tick, the same "Answer saved." note and the same short pause, the character stays neutral, and the treat counter is
hidden so it can't give the answer away. How many were right, and the treats earned, show on the results at the end of
each block. (Test-outs are practice, not assessments: they answer right away.)

An assessment is not limited to 20 minutes. It comes in blocks, each a set of whole parts planned at about 20 minutes,
and a block is never cut off: it ends when its parts are done. After each block the rest of the check is re-planned at
her pace (her time over an average kid's time on the same questions), so a kid who takes longer gets more blocks, never
a thinner check. It can run over several days, one block a day, for as long as it takes to find where she really is.
Her pace carries over to the next assessment.

A part answered faster than anyone can read it (under 7 seconds a question on average, skips included) was tapped
through and tells nothing, so it is asked again once, from where it started, and that block does not count toward her
pace. A kid can be set to start at a grade (`start` in `KIDS`; Charlie starts at 4th grade, Patrick at 3rd). Every Common Core concept
below that grade is marked mastered the first time she opens the game (`COACH.applyFloor`), so the map and the parent
report start at that grade straight away; no check, first or later, searches lower, and a check already under way is
moved up to it (`COACH.pretestFloor`). Memory checks spot-check those concepts a couple at a time (Earlier-grade spot
checks, above), so any that are not really known go back on the path.

## Parent PIN: added 12/24/2026, removed 12/29/2026

Yan said yes on 12/24/2026 to locking the Parent view with a PIN (16.5): the page asked for it, and the save service
kept a hash of it and held back the Parent view's changes (block length, tailoring pause, a parent's undo of tailoring,
a new assessment, reset) from any save without the unlock. No PIN was ever set, so from 16.5 to 16.6 the Parent view
stayed locked for everyone. Yan, 12/29/2026: "Remove the pin from all the apps", "Publish the non pin versions". 16.7
takes it all out, page and save service: **Parent view** opens straight away as before 16.5, and its changes save with
no unlock. Gone: the PIN box, `/parent/unlock`, `keepParent`, `tools/set-parent-pin.ps1`, `test/pin.js`. Left behind and
harmless: the service's empty `mw_pin_tries` table, and `t0` on any assessment started while the PIN was in. What
this means: anyone with the game's address can open the Parent view, see the kids' levels and answers, and reset
progress, as was true before 12/24. The commit to bring the PIN back from is a021265.

## Parent view: reset and history

**Reset to this assessment** (two taps, next to Start a new assessment) rebuilds the kid's progress from the latest
assessment alone (`COACH.resetToAssessment`): what it placed is mastered and nothing else. Parts she tapped through are
opened again and come first the next time she plays; the report works from the parts done so far (once half are done)
and is worked out again when she finishes. Practice after the assessment (memory checks, tricky spots, help lessons,
practice blocks) is cleared and taken out of the daily log; treats, characters, world, settings (sound, block minutes,
tailoring paused), the tailoring profile, the times-table facts, the long-division progress and the assessment
history stay. (Until 12/5/2026 the reset dropped the block minutes, the tailoring profile, the times tables and long
division: it rebuilt the save from a fixed list of fields, and the save service only put the first two back when two
devices' saves happened to be merged.) The save carries `reset.t`; the save service accepts a save with a newer reset even though it drops
mastered concepts (never characters), refuses any save from before it, and merges a stale device onto the reset copy.
Every accepted save is still kept in `mw_history`.

**The report moves with every block.** At the end of each assessment block (or when she stops part way) the parts she has
finished are applied right away (`COACH.pretestApply(p, pre, now, true)`): concepts below where each finished part placed
her are mastered, while a part still being searched, or one asked again because she went too fast, waits until it is done.
`pre.nm` keeps the running total, so the last block ends exactly where one apply at the end would. A parent view left
open on any device redraws when new progress arrives (15 s poll), keeps open question sets and the scroll position,
and shows when progress was last saved.

**The report rests on every block, not the assessment alone.** Grade level, percentile and how firm the numbers are
come from all the blocks done so far: assessment blocks place what she already knows, practice blocks add what she
masters, and memory checks take away what slipped. Assessment questions and practice problems both count toward how
firm the report is (`COACH.report` → `blocks`, `answered`).

**Blocks** lists every block newest first (`COACH.blockList`): each block of each assessment (the questions of the parts
planned in it; a part asked again counts in the block it was asked again in) and each practice block, including one in
progress or left unfinished on an earlier day (archived into `bhist` with `partial` when the next block starts). Open a
block to review every question: the exact problem rebuilt from its seed, the right answer, and how she answered. Practice
blocks keep their problems in `q` (`[concept, level, seed, step, kind, right first try, right in the end, ms, first wrong
answer, skipped]`; the last 15 blocks keep them). Assessment block end times are kept in `pre.bend` (and `bl`, `bi`,
`bms`, `bend` in each `asm` line); older blocks are dated from the daily log.

**Block archive and review (11/23/2026).** Every block with its questions is also kept for good in the D1 table
`mw_blocks` (`GET`/`POST /blocks/<kid>`; a block only ever gains questions there). Every device sends the blocks it
sees that the archive lacks (`Arch` in game.js; the block in progress goes in once finished or left for another day), so
blocks whose questions the save has let go of still open, and blocks the save no longer lists are shown marked
"archive" (review only, not counted in the report). Each opened block has "Go through one at a time" and "Only the
ones not right first try": the `#review` screen shows one question as she saw it, her answer, the right answer and
the worked answer, with Previous/Next, numbered dots and arrow keys. `tools/archive-blocks.js` backfills from the
current saves; `test/review-shot.js <saves.json> <dir> [kid]` takes phone and laptop screenshots against the mock.

**History** charts grade level (with the average student in her grade), the estimated national percentile, concepts
mastered, problems answered (right first try, other practice, assessment questions) and minutes, over 7 days, 30 days,
3 months, 1 year or all time (`COACH.history`): day by day up to a month, week by week up to about 6 months, month by
month beyond. Each assessment adds a line to `asm` in the save (date, questions, right, grade level, percentile),
updated after every block, shown as rings on the charts and in a table.

## The coach

Every problem carries its worked shortcut (`how`), a break-down into smaller questions with the same numbers
(`steps`), and its likely wrong answers (`traps`). Each trap names the concept that mistake points to.

- First miss: try again, with a hint aimed at that mistake.
- Second miss: the answer and the worked shortcut, then the break-down steps.
- If the mistake points at a different concept the kid has already reached, that concept becomes a tricky spot,
  with two practice problems at the end of the round. Examples: a forgotten carry points at "Trade 10 ones for a ten",
  a sign slip at adding integers, and adding the bottoms of fractions at common denominators.
- On the hub, tricky spots keep a Practice button until 3 in a row are right. Missing a tricky spot's practice adds
  the concept one step back.
- General checks also catch answers 10 times too big or small, reversed digits, sign flips and carrying slips.

### "I have no clue"

After 3 minutes on one problem an "I have no clue" button appears beside Hint (`clueMs` in `src/game.js`; the clock
starts when the problem is shown, or when she taps that her pencil and paper are ready). It takes two presses, like
Check. It opens a tutorial on that concept, at the level of the problem she is stuck on:

1. One worked problem to watch: the trick, the problem, each line of the solution coming in one at a time with the
   voice, the picture, the answer.
2. A similar problem taken step by step. Each step is typed and checked. The problem stays in view on every step, and
   the steps already done pile up under it as "Your work so far". Then she puts the steps together.
3. "How do you feel about it now?", kept for the parent report with the rest of the lesson (`from: 'clue'`).

Then "Back to my problem": the same problem is asked again. It took one miss when she pressed the button, so a right
answer now counts as right on the second try. In an assessment or a memory check the question counts as not known
(kept as "no clue" for the parent view, and left out of the mistakes to go over), and the next question follows the
tutorial. The step-by-step view (problem in view, work so far) is the same in every help lesson.

## A right answer

In practice a right answer is seen and heard at once: two bell notes that climb as the streak grows (one gentler bell
when it took a second try), the answer box turns green with a check mark, stars burst from it, the keys fold away so
the praise sits right under the answer with the streak and the treats earned, the character jumps (it rides in the
praise box on a phone, where the side card is hidden), and the new progress dot pops. A miss buzzes and shakes the
answer box red. Sounds are made in the page (no recordings); on iPhones and iPads they play even with the mute switch
on, and the Sounds setting turns them off.

## Answer-key sweep (12/19/2026)

Yan, 12/19/2026: "go through every world and account … check that each question generator produces correct answer
keys and sensible difficulty, look for anything broken on a phone screen". Every concept's maker was checked against
its own math, worked out again from the question text and the picture (clock hands, coins, plots, tables), with
the steps, the worked lines and the traps. That came to several hundred thousand problems, and no answer key was wrong.
What was wrong was the problem around a right key, and those makers were fixed:

- Impossible givens: `d_condformula` gave probabilities whose P(A or B) came to more than 1, and `x_vieta` asked for
  "the two solutions" of quadratics that have no real ones (r² + s² even came out negative). Both now draw again.
- Giveaways: `p_twostep` sometimes asked for an In or Out already shown in its table, and `f_proportion` d2 for an x
  that matched the other fraction's top or bottom.
- False worked lines: "start with the bigger number" naming the smaller one (`a_make10`), "the estimate is close" when
  it was off by more than the answer (`n_estimate`), "9 does not go into 18" (`f_ratio`), "4 is bigger than 4"
  (`m_fixit`), "2 fits into 8 once" (`fa_div2510`), "Less than an hour passed" (`t_elapsed`) and "less than a dollar
  more" (`c_budget`) when they were not true.
- Odd problems: a 0-minute step (`t_elapsed`), 9 × 1 (`m_x9`), "1 minutes", "1 cups", "a 11-sided polygon", a
  negative amount for a 5th grader (`x_readexpr`), a triangle's slanted side labelled shorter than its own height
  (`g_tri`, now its drawn length), a flat line in "where two lines cross" (`x_cross`), and ÷ 5 or ÷ 25 with a decimal
  answer that did not say to give a decimal (`m_div5`).
- Money shows thousands commas ($1,936.00), the way the questions write them.

`node test/answers.test.js` makes thousands of each of these and fails if one comes back.

On a phone (320 to 430 px wide, every kid, light and dark) nothing scrolls sideways or sits off the screen. The one
fault was the world's name in the map's top bar, which never fit beside Players and the two counters and showed as
"M…". Below 520 px it is hidden; the card under it names the world.

## Second review (12/24/2026)

Yan, 12/24/2026: "Do another bug fix pass … Review everything that is committed locally but not live" (16.1 to 16.4).
Every maker was run against the live version seed for seed (39 of 1,341 concept levels differed, each read), and
402,300 problems were swept again: every bare sum worked out again from its text (32,972, none wrong), no trap equal
to the answer, no broken text. While it ran, the parent PIN went live as 16.5 on top of 16.0 (another session, pushed 12/24 at 5:56 pm),
so this review was renumbered 16.6 and the live 16.5 was merged into it (its own commit, ca9b708, still says 16.5):
the two touch different parts of the page, only the version number clashed, and every check below was run again on
the merged page, with the PIN check of the time. What it found and changed (16.6):

- **A fix from the first pass broke a problem.** "Type the time for 6 minutes to 5" had lost its number and read "Type
  the time for minutes to 5", with the same hole in its worked lines (`t_minute`, hard level, 4 problems in 10). The
  "1 minutes" fix used `plural`, which gives only the word. The number is back.
- `x_cross`: the flat line was only taken out for one of the two lines; "y = 2x + 2 and y = −5 … what is the
  y-coordinate" still came up. No flat line at the hard level now, and at the medium level a labelled flat line asks
  for x, since y is written in its equation.
- Seeds: two first-pass fixes changed what was drawn (`m_x9` 2 to 6 for 1 to 6, `f_repeat` 1 to 8 for 0 to 9), so every
  saved seed of those levels rebuilt a different problem in the block review and in going over mistakes. They now draw
  as before and draw again on the unwanted number, so only those seeds change.
- The end-of-block summary gave the next block's size from before the block counted: after a fast block it still said
  the old size, and the next block then came out bigger (26 said, 38 given). It also blamed a smaller next block on
  "this one took longer than planned" when the cause was the next concept. Both fixed (Practice blocks, above).
- Done today: the tag and "Last full block" showed on the "Go over your mistakes" tile, a map left open overnight
  kept "Done today" the next morning, the date line was meant to be bold and was not, "yesterday" was 24 hours back
  instead of the day before (wrong for an hour after a clock change), and on a phone the taller tile's round ends cut
  into its title and tag. All fixed (Done today, above).
- Wording of the same kind the first pass fixed: "1 boxes", "1 hours", "1 liters", "1 wholes", "1 pieces", "1 zeros",
  "1 places", "1 squares", "The leftover is 1 eggs", "+ 0 min", and "a" for "an" before 8, 11, 18 and 80 to 89 ("A 8 by
  17 rectangle", "a 85° angle", "A 11 m rope"; `aNum` in `src/core.js`). Words only: the seeds draw the same numbers.

Left as they are: fractions of an inch keep "inches" ("3/4 inches"), and `g_metric`'s hard level asks a 4th grader for
decimals to thousandths (98 g = 0.098 kg), which is its 5th-grade standard (5.MD.A.1).
`node test/answers.test.js` and `node test/test.js ../index.html` hold each of these.

## Look

Everything is set in Verdana (built into Windows, Mac, iPhone and iPad), with Atkinson Hyperlegible on Android.
Three worlds: the axolotl lagoon and the candy sweetshop (from Spelling Worlds), and the football stadium (Yan,
12/18/2026: Patrick "likes football"), each with a plain high-contrast color scheme (text about 15:1, secondary text
about 7:1, buttons 5:1 or better) and soft dark versions; no moving scenery behind the page. The stadium lives in
`src/game.js` (`WORLDS.football`, `FOOTBALL_CHARS`, the `DRAW` pictures) and its colors in `src/template.html`: field
green, footballs for currency, and six characters to earn (Football, Helmet, Foam Finger, Goal Post, Jersey, Coach
Whistle) with the same faces and moods as the others.
Words and thin lines drawn in a world color (carries, hop arcs and labels, arrows) use `--sky-ink`, `--good-ink`,
`--bad-ink` and `--accent-ink`, the color mixed with the ink, since the button colors are too dark to read as text in
the dark look; a label on a filled bar is white (12/8/2026).
Sentences are regular weight; headings, numbers and buttons are bold. The layout is checked at phone width.

## Layout

- `index.html` is the built page; do not edit it by hand. `node build.js` rebuilds it from `src/`, plus the Spelling
  Worlds palettes, scenes and characters, which are read from the last commit of the sibling `spelling-worlds` repo.
- `src/core.js`: helpers, pictures, the concept registry, and how typed answers are read and checked.
- `src/concepts/*.js`: the concepts. `a1` (number sense, adding, patterns to 5th grade), `a2` (times and dividing to
  4th, time, money), `b` (fractions, decimals, percents, factors, shapes), `c` (algebra, data and chance), `d`
  (shortcuts from 5th grade up, integers, later patterns, powers and logs, trig, calculus), `e` (word problems, written
  methods, find the mistake), `f` (extra shortcuts), `h1`/`h2` (high school standards, regular and (+)), `k1`/`k2`
  (grades 2-5 and 6-8 standards). `z_ccss_k8` and `z_ccss_hs` list the Common Core standards, map concepts to them
  and move a few concepts to their Common Core grade.
- `src/engine.js`: the path, mastery, review, placement and diagnosis. `src/game.js`: the page.
- `worker/`: the save service (Cloudflare Worker + D1, tables `mw_saves`, `mw_history` and `mw_blocks` in the Spelling Worlds
  database). Saves are online only; nothing is kept in the browser. Two devices' saves merge, and a mastered concept
  is never lost: the service refuses a save that drops one. So a concept taken out of the game keeps its record in
  the save, untouched (`normalize` in `src/game.js`). Removing the Hundred chart moves concept on 12/7/2026 deleted
  Charlie's mastered record of it, and from then on every save of Charlie's was refused: a new block stopped after its
  2-question memory check (Yan, 12/15/2026: "only generating two questions and isn't starting a new block").
  Every open page checks for other devices' progress every 15 seconds, and a page left open in the
  middle of a round or an assessment picks up at the next unanswered question when the same kid has moved on elsewhere. Help lessons
  are saved step by step too (`hl` in the save): another device continues at the same step of the video or the lesson. Deploy from `worker/` with wrangler and `CLOUDFLARE_API_TOKEN` set.
- `test/`:
  - `node concepts.test.js`: every concept at every level, many times over (answers typeable, no broken text, steps and traps well formed). `--show <id>` prints samples.
  - `node answers.test.js`: the makers fixed in the answer-key sweep (12/19/2026) stay fixed.
  - `node engine.test.js`: the path, mastery, placement and the coach.
  - `node standards.test.js`: Common Core coverage.
  - `node logic.test.js`: the merge rules.
  - `node tune.test.js`: the tailoring rules in `tools/tune.js` (strong, hard, slipping, one step at a time, undo,
    mistakes rebuilt from their seeds). `node tune-shot.js ../index.html <saves.json> <folder> [kid]` takes phone and
    laptop screenshots of the Practice blocks and Tailored cards.
  - `node phone-shots.js <folder> .`: phone-size screenshots of each screen, for a look by eye.
  - `node test.js ../index.html`: headless Chrome, against an in-memory stand-in for the save service. It calls the
    game's own functions to answer, so it passes even when the keys or the answer box on screen are broken.
  - `node keypad.js ../index.html`: types with real taps and key presses and reads the answer box that is on screen,
    in a fresh round and after each way through a help lesson ("I have no clue", a lesson inside a round, a lesson
    left part way, a lesson from a concept's page, a round picked up from the map).
  - `node soak.js ../index.html --saves <saves.json> --kid riley --view phone --n 90 --seed 2`: plays that kid's next
    blocks from a copy of the saves (a file of `GET /saves`; mock service only) the way a kid does, with every press
    made where the button is on screen: right and wrong answers, hints, "I have no clue", help lessons, leaving a
    lesson part way, going over mistakes. It fails when something typed does not show, a key or button is covered or
    off the screen, nothing can be pressed for 8 seconds, or the page throws an error. Views: `laptop`, `tablet`,
    `phone`. Without `--saves` it plays practice rounds on a spread of concepts.

## The parent report email, after every block

`tools/daily-report.js --after-block --state <file>` makes the parent report email whenever a block has finished since
the last report: a practice or assessment block that is done, or one left untouched for 45 minutes (she stopped part
way; it is reported again if she goes on with it). The email opens with the block just finished (score, time, what was
mastered, the memory check, what she missed on the first try), then today, then grade levels worked out from every
block so far. With no new block it writes nothing and prints `NO NEW BLOCK`; `--force` makes the report anyway. The
blocks already reported are kept in the state file (on the Legion: `%LOCALAPPDATA%\math-worlds\report-state.json`).
A Claude scheduled task, "Math Worlds parent report after each block", runs it every hour from 6 AM to 10 PM Central
and emails the report when there is one. Without `--after-block` the script makes the old once-a-day report.

## Versions

Yan, 12/21/2026: numbered versions, "do it based on the prior commits"; 12/24/2026: the same version rules as YChat in
every app he makes. A minor update (a fix, an improvement to something the game already does) adds to the number after
the point (16.2 to 16.3); a major feature raises the number before it (16.3 to 17.0). The number is `VERSION` in build.js; it goes into version.json and the foot
of the parent view. Bump it with every change to the page and add a line here. Commits that changed only the README,
tests or tools have no number of their own.

| Version | Date | Commit | What |
|---|---|---|---|
| 1.0 | 11/15 | 43281fa | First game: 59 shortcut lessons, a coach that diagnoses mistakes, a placement check |
| 2.0 | 11/15 | cccaa67 | 299 concepts from 2nd to 12th grade, the mastery path, pencil and paper |
| 2.1 | 11/15 | 56b0567 | Phone layout fixes |
| 3.0 | 11/15 | 1c6573b | Common Core alignment, 149 new concepts |
| 4.0 | 11/15 | 5c553e7 | Progress and settings saved online, continue on any device |
| 5.0 | 11/15 | d143838 | Parent view: grade levels, percentile, practice log, charts |
| 6.0 | 11/15 | df9caa5 | Plain readable look; parent-started assessments |
| 7.0 | 11/15 | bf65fb6 | Help lessons when a concept isn't clicking |
| 7.1 | 11/16 | 6505962 | Right answers seen and heard; no feedback during assessments |
| 8.0 | 11/16 | 1b48918 | Practice blocks, memory checks, slipped concepts relearned first |
| 8.1 | 11/16 | 7a417ee | Blocks sized from her pace, never cut off by the clock |
| 8.2 | 11/17 | 4c2c73b | Parent view reset and history charts |
| 8.3 | 11/18 | 8012d71 | Problems read a line at a time; in your head or pencil and paper |
| 8.4 | 11/18 | 49d5935 | Earlier-grade spot checks |
| 8.5 | 11/19 | 6865b33 | Parent view shows every assessment question and answer |
| 9.0 | 11/19 | 589a94e | Devices stay in step |
| 9.1 | 11/19 | 80663b7 | Help lessons sync mid-lesson |
| 9.2 | 11/20 | 1a4bb85 | Problems read at or below her grade |
| 9.3 | 11/20 | 4255fa3 | Parent view updates with every block |
| 9.4 | 11/21 | be2dcff | Report rests on every block; Blocks card |
| 10.0 | 11/21 | fd51354 | One problem, one screen |
| 10.1 | 11/21 | 4b6e4aa | Check takes two presses; Back in assessments |
| 11.0 | 11/21 | 1b4ea5f | Going over mistakes at the end of every block |
| 11.1 | 11/22 | 398a9ca | Find-the-mistake as a real two-part question |
| 11.2 | 11/23 | 335926d | Plain wording, "I have no clue" tutorial |
| 11.3 | 11/23 | 5b53c7a | A block runs straight through |
| 11.4 | 11/23 | 4e02798 | Block archive, question-by-question review |
| 11.5 | 11/24 | 1323047 | Constant block calibration; blocks grow when she is fast |
| 11.6 | 11/24 | 55a6159 | One screen in every state |
| 11.7 | 11/24 | 0042850 | No counting chores |
| 11.8 | 11/26 | 1831819 | Typing always shows |
| 12.0 | 11/28 | 69a97b7 | Block length set by a parent; tailoring for each kid |
| 12.1 | 11/29 | 36e5c2c | Going over mistakes adds more like each |
| 12.2 | 11/30 | 33e2857 | Typing fractions drawn stacked |
| 13.0 | 12/05 | e0de829 | Times tables |
| 13.1 | 12/05 | 03df5ba | Multiplication pyramids |
| 14.0 | 12/05 | c4261f8 | Long division, step by step |
| 14.1 | 12/05 | f32b026 | Test pass over the new modes |
| 14.2 | 12/06 | dc3936e | Times tables: tap a number to pick that table |
| 14.3 | 12/06 | 9c9fe74 | Lessons in pictures and short lines |
| 14.4 | 12/07 | 0b12548 | Hundred chart moves removed |
| 14.5 | 12/08 | c68eda9 | Long division: lines stay on screen, numbered hops |
| 14.6 | 12/15 | 615b5b7 | Saves no longer refused after a concept is removed |
| 14.7 | 12/15 | cdd5a8b | Every Check takes two taps, away from the keypad |
| 14.8 | 12/16 | 081ebee | Readable pictures, tighter help-lesson fit |
| 14.9 | 12/16 | 17c4dd2 | No long adding in her head; hint streak fix |
| 15.0 | 12/18 | 874ee65 | Patrick's account |
| 16.0 | 12/18 | daf3bdf | Football Stadium world |
| 16.1 | 12/19 | af4cb36 | Answer-key and phone sweep; the number itself added 12/21 (live 12/24 with 16.6) |
| 16.2 | 12/21 | 075d505 | A block keeps its size while she works; a fast block makes the next one bigger (live 12/24 with 16.6) |
| 16.3 | 12/24 | 3c8b531 | "✓ Done today" on each tile in Up next (live 12/24 with 16.6) |
| 16.4 | 12/24 | b5a499d | "Last full block" date on the Today's practice tile (live 12/24 with 16.6) |
| 16.5 | 12/24 | a021265 | The Parent view needs the parent PIN; went live on top of 16.0, without 16.1 to 16.4; taken out again in 16.7 |
| 16.6 | 12/24 | ca9b708 | Second review: the "minutes to" clock problem, next block size in the summary, Done today tags; 16.1 to 16.4 and the live 16.5 together (live 12/24, merge 8ebe2ce) |
| 16.7 | 12/29 | d7d871a | Parent PIN removed from the page and the save service: Parent view opens straight away again (live 12/29) |
| 16.8 | 12/30 | 6537db9 | In your head means in your head: 55 × 11 and 86 levels moved to pencil and paper (not live yet) |
| 17.0 | 12/30 | | Tricks are taught, not asked cold: no trick product in your head (124 levels on paper since 16.7), a new level opens on its lesson page with a worked example, and trick skills are out of the placement check (not live yet) |

## Planned, not built yet

- **Conversion-factor button on unit-conversion problems.** Yan, 12/20/2026: "for math world, unit conversion problems
  give a little button that will show the conversion factor, add to plan dont' implement yet". And: "it should show
  the entire conversion table for example for gallons it should go from gallons to quarts to pints, to cups, etc. down
  to the smallest useful unit". A small button on the problem card opens the whole ladder for that unit family, biggest
  to smallest useful unit (gallon = 4 quarts, quart = 2 pints, pint = 2 cups, cup = 8 fluid ounces; likewise mile → yard
  → foot → inch, kilogram → gram, hour → minute → second). Applies to the
  unit-conversion makers, such as `t_convert`, `g_custom`, `g_metric` and `g_convrate`. Not built: wait for Yan's go.
