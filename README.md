# Math Quest

A math practice app for Nathan (3rd grade) and Ethan (2nd grade), made for a tablet browser.

- One profile per kid on the same tablet. Each kid starts in their own grade but can open any grade.
- 45 skills from the Common Core math standards (see `skills.js`): 19 for grade 2, 20 for grade 3, and 6 grade 4 "stretch" skills (multi-digit ×/÷, adding fractions, decimals, factors, big-number rounding) for when 3rd grade is done.
- Rounds of 10 questions with a number keypad or big answer buttons, a hint after the first wrong try, streaks, and up to 3 stars per skill.
- **Speed sprint** on each grade: as many facts as you can in 60 seconds (add/subtract for grade 2, times and division for grades 3 and 4). You only race your own best score, and missed facts go into spaced review.
- **Sticker book**: every 3 stars opens a new sticker (45 to collect), with confetti for 3-star rounds.
- Progress (stars, scores, missed facts) is saved in the tablet's browser, and with cloud save turned on also in Firestore, so it follows the kids between the tablet and the computer.

## 🎯 Power-up path (catch-up)

A catch-up plan for a kid who is behind (`boost.js`), opened from the banner at the top of the Grade 2 tab. It covers 10 foundations in teaching order: four from 1st grade (counting to 120, facts to 10, facts to 20, tens and ones) and six from 2nd grade (hundreds/tens/ones, adding and subtracting 2-digit numbers, word problems, time, money).

- **Check-up**: an easy and a hard question for each foundation, skipping the hard one when the easy one is missed (11 to 20 questions, with a stretch break halfway). No hints. Both right = ⚡ powered up, one right = 🌱 growing (level 2), none = 💪 let's practice (level 1). A fact that's right but took more than 6 seconds counts as not fluent yet.
- **Missions**: 8 typed questions on the first foundation that isn't powered up. A "Watch me" worked example comes first for each new level. 3 right in a row moves up a level (after level 3 the foundation is powered up); 2 misses in a row moves down and shows the example again. Questions 3 and 6 are spaced review of powered-up foundations, coming back after 1, 2, 4, 8 and 16 missions; two missed reviews in a row reopen that foundation.
- **Pictures**: ten-frames, base-ten blocks, number lines with jumps, bar models for word problems, clocks and coins, in questions, hints and examples. Every question and example step has a 🔊 read-aloud button.
- **Word problems** are taught by type: TOTAL (put together), CHANGE (gets more / gives away / missing start) and COMPARE.

This follows the What Works Clearinghouse practice guide *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades* (Fuchs et al., 2021): systematic instruction with worked examples, precise math language, visual representations, number lines, word problems by schema, and short timed fact practice (the ⚡ Speed sprint).

## 👪 Grown-ups page

The button under the profiles shows, for each kid, the Power-up check-up result and current level for every foundation, how often they're right on the first try, the question types they miss most, "try at home" ideas for the next foundations, and their lowest-scoring regular skills.

## Drawing studio

Each kid has a 🎨 Draw button on their skills screen (`draw.js`). It's a finger-drawing pad with a pen, rainbow brush, paint bucket, eraser, shape stamps (each shape says how many sides and corners it has), emoji stickers, and symmetry modes (mirror, 4 ways, snowflake) that show the lines of symmetry. Drawings save to "My drawings" on the tablet (up to 30 per kid, kept automatically when the kid leaves the page), where they can be reopened, downloaded or deleted. Drawings are not in cloud save.

## Coding

The **💻 Coding** tab (next to the grade tabs) has 75 robot coding puzzles in `coding.js`, in two parts, plus the 🐍 Python lab. A kid builds a program and presses Run to move a robot to the star, picking up gems on the way. Every open level stays open; the first unsolved one in each part is marked "Next".

### 🤖 Beginner coder (30 levels, for both kids)

1. **Arrow steps**: a program is a list of steps done in order (sequencing).
2. **Bug hunt**: a program with a mistake. Run it, see the red block where the robot bumped, fix it (debugging).
3. **Loops**: a block limit means the kid has to use a Repeat block.
4. **Turn and go**: the robot faces a way; Go moves forward and turns spin it in place (relative directions).
5. **Loop master**: loops with turns, ending with a loop inside a loop.

### 🚀 Real coder (45 levels)

Open right away for 3rd grade and up (Nathan), and for a younger kid once every beginner level has a star.

6. **If**: the robot only picks up a gem when told to (✋ Pick up), and one program has to work on 2 or 3 boards with gems in different places, so it must ask "If gem here" (conditionals).
7. **Repeat until ⭐**: a loop that runs until the robot reaches the star, on boards of different lengths (while loops), plus a bug level with a loop that never ends.
8. **If / else mazes**: the robot can check for a path ahead, left or right. Ends with a real maze solved by the "right hand on the wall" rule.
9. **Functions**: teach ✨ My move once, then use it many times (procedures, `def`).
10. **Counting loops**: `for i in range(1, n)` with a "Go i steps" block, so the robot walks further each time (variables), making stairs and spirals.
11. **Read the code**: read a short Python program and tap where the robot will stop, then run it to check.
12. **Change the code**: fix or change real Python code (a number, a turn, an indent, an infinite loop).
13. **Write the code**: write Python from scratch, by typing or with command buttons, ⇥ push in / ⇤ pull out for indents, and friendly error messages with line numbers ("Did you mean forward()?").

Every block program in units 6 to 10 is shown live as Python next to the blocks, and the line that is running lights up. The order of units 6 to 10 follows Code.org's CS Fundamentals Courses C to E (2nd to 4th grade). The move from blocks to text uses the dual view (blocks and text side by side, which research on block-to-text transition finds helps) and then the PRIMM steps for teaching programming: Predict, Run, Investigate, Modify, Make.

The Python is a small, real subset: `forward()`, `forward(i)`, `turn_left()`, `turn_right()`, `pick_up()`, `for step in range(3):`, `for i in range(1, 5):`, `while not at_star():`, `if gem_here():` / `path_ahead()` / `path_left()` / `path_right()`, `else:`, and `def my_move():`. Stars reward a short program: 3 stars for the fewest blocks or lines.

### 🐍 Python lab (59 levels)

Real, typed Python for after the robot puzzles (`python.js`). Open right away for 3rd grade and up, and for a younger kid once every Real coder level has a star. Programs run in the browser with [Skulpt](https://skulpt.org) (`vendor/`, MIT license), which loads the first time a Python level opens.

14. **Print and text**: `print`, quotes, `+` and `*` on text.
15. **Variables and math**: variables that change, order of operations, `//` and `%` (sharing cookies), area and perimeter.
16. **Input**: `input()`, `int()`, f-strings: a doubling machine, a times machine, a silly story.
17. **If, elif, else**: `==` vs `=`, even or odd, grades, the bigger number.
18. **For loops**: `range`, a times-table printer, sums, countdowns, star triangles.
19. **While loops**: a loop that never ends (fix it), "are we there yet?", doubling pennies, counting guesses.
20. **Lists**: indexes from 0, `append`, `len`, `sum`, `max`, `join`, a shopping list.
21. **Functions**: parameters and `return`: `square(n)`, `is_even(n)`, `times_table(n)`.
22. **Turtle art**: shapes where the turns add up to 360°, `polygon(sides, size)`, spirals, free drawing.
23. **Projects**: a number guessing game, a times-table quiz, rock paper scissors, a calculator, and "make your own program".

Each unit follows **PRIMM** (Predict, Run, Investigate, Modify, Make; Sentance, Waite & Kallia 2019): 🔮 **Predict** what code prints before running it, 🧩 **Arrange** mixed-up lines (Parsons problems, shown by Ericson et al. 2017 to teach as well as writing code in less time; some have an extra line that doesn't belong), 🐞 **Fix** a bug, ✏️ **Change** working code, 🛠️ **Make** a program from scratch.

- **Checked by running.** Make, Fix and Change levels run the kid's program with hidden test answers (and fixed random seeds for games) and compare what it prints with the model answer, so any correct program wins. If it's wrong, the kid sees which test, which output line, and what was expected. Some levels also need a loop or a function (`must` rules), or ban typing the answer (`mustNot`).
- **Friendly errors.** Python errors are explained in kid words with the line marked ("To ask *is it equal?* use =="; "Did you mean print? Capitals matter"), with the real Python error under it.
- **Tablet-friendly editor.** Colored code, line numbers, auto-indent after `:`, buttons for the unit's commands and for symbols that are hard to find on a tablet keyboard, ⇥/⇤ indent, undo, and a console where `input()` asks right in the output. ▶ Run is interactive; ✅ Check runs the tests. A ■ Stop button ends loops that never stop.
- **Help that fades.** A 💡 hint after 2 misses and an answer after 4. Stars: 3 for at most one miss with no help, 2 for a few misses or the hint, 1 after seeing the answer.
- What the kid typed is kept on the tablet per level (`localStorage`, `mq-py-<kid>-<level>`).

Each level's progress is saved with the math skills under the id `code-<level>` (for example `code-loops-3` or `code-ifelse-2`), so it goes to the cloud the same way.

## Teaching approach

- **Type the answer, don't pick it.** Arithmetic, word problems, rounding and clock reading use a number keypad, because recalling an answer builds memory better than recognizing it (retrieval practice and the generation effect). Multiple choice is kept for symbols and pictures that are hard to type: >, <, =, odd/even, fractions and shape names.
- **Spaced review.** A question a kid misses comes back in a later round (every 3rd question), and leaves the review list once they get it right first try.
- **Mastery before moving on.** A skill is mastered after two rounds of 9 or 10 out of 10. The next unmastered skill in the kid's grade is marked "Next up", but every skill stays open.
- **Mixed review.** Each grade has a tile that mixes questions from skills the kid has already practiced (interleaving).
- **Fluency after understanding.** The Speed sprint is optional, has no penalty, and compares a kid only with their own past best, which keeps timed practice low-pressure.
- **Hint, then the answer.** The first wrong try shows a hint; the second shows the answer with the explanation.

## Run it

It's plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or serve the folder with any static host.

## Cloud save

Progress is stored in the Firestore database of the Firebase project `family-project-7e659`, one document per kid in the `kidMath` collection (`kidMath/nathan`, `kidMath/ethan`). There is no sign-in: `firestore.rules` lets anyone read and update the kids' documents in `kidMath` (no deleting), and leaves every other collection locked for other projects.

- `firebase-config.js`: the web app's config. With an empty `apiKey`, cloud save is off and the app saves on the device only.
- `cloud.js`: uploads changes a moment after each answer, and listens for changes from other devices.
- `sync.js`: merges two copies of a kid's progress, keeping for each skill the copy with more practice.

Setup steps for the Firebase console: [docs/firebase-setup.md](docs/firebase-setup.md).

## Check the questions

```
node test/skills.test.js
node test/sync.test.js
node test/coding.test.js
node test/python.test.js
```

Generates 2,000 questions per skill and checks every answer is valid, then checks how progress from two devices is merged, then checks every coding level can be solved within its block limit.

## Add a grade

Add skills to the list in `skills.js` with a new `grade` number. A tab for that grade appears automatically.
