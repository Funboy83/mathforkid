# Math Quest

A math practice app for Nathan (3rd grade) and Ethan (2nd grade), made for a tablet browser.

- One profile per kid on the same tablet. Each kid starts in their own grade but can open any grade.
- 45 skills from the Common Core math standards (see `skills.js`): 19 for grade 2, 20 for grade 3, and 6 grade 4 "stretch" skills (multi-digit ×/÷, adding fractions, decimals, factors, big-number rounding) for when 3rd grade is done.
- Rounds of 10 questions with a number keypad or big answer buttons, a hint after the first wrong try, streaks, and up to 3 stars per skill.
- **Speed sprint** on each grade: as many facts as you can in 60 seconds (add/subtract for grade 2, times and division for grades 3 and 4). You only race your own best score, and missed facts go into spaced review.
- **Sticker book**: every 3 stars opens a new sticker (45 to collect), with confetti for 3-star rounds.
- Progress (stars, scores, missed facts) is saved in the tablet's browser, and with cloud save turned on also in Firestore, so it follows the kids between the tablet and the computer.

## Drawing studio

Each kid has a 🎨 Draw button on their skills screen (`draw.js`). It's a finger-drawing pad with a pen, rainbow brush, paint bucket, eraser, shape stamps (each shape says how many sides and corners it has), emoji stickers, and symmetry modes (mirror, 4 ways, snowflake) that show the lines of symmetry. Drawings save to "My drawings" on the tablet (up to 30 per kid, kept automatically when the kid leaves the page), where they can be reopened, downloaded or deleted. Drawings are not in cloud save.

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
```

Generates 2,000 questions per skill and checks every answer is valid, then checks how progress from two devices is merged.

## Add a grade

Add skills to the list in `skills.js` with a new `grade` number. A tab for that grade appears automatically.
