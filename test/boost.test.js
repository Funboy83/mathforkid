// Power-up path: every strand makes valid questions at every level, examples are complete,
// and the plan logic (check-up placement, levels, spaced review) behaves.
// Run with: node test/boost.test.js
const P = require("../boost.js");
const assert = (c, m) => { if (!c) { console.error("FAIL:", m); process.exitCode = 1; } };

for (const s of P.strands) {
  for (const level of [1, 2, 3]) {
    for (let i = 0; i < 2000; i++) {
      const q = s.gen(level);
      const bad = [];
      if (!q.text || !q.hint || q.key === undefined) bad.push("missing text/hint/key");
      if (q.format === "time") { if (!/^(1[0-2]|[1-9]):[0-5]\d$/.test(q.answer)) bad.push("bad time"); }
      else if (!/^\d{1,3}$/.test(q.answer)) bad.push(`answer not a 1-3 digit whole number: ${q.answer}`);
      if (/NaN|undefined/.test(q.text + q.answer + (q.svg || "") + (q.hintSvg || "") + q.hint)) bad.push("NaN/undefined");
      if (bad.length) { assert(false, `${s.id} L${level}: ${bad.join(", ")} ${JSON.stringify(q.text)}`); break; }
    }
    const ex = s.example(level);
    assert(ex.title && ex.steps.length >= 2 && ex.steps.every((st) => st.say && !/NaN|undefined/.test(st.say + (st.svg || ""))), `${s.id} example L${level}`);
  }
  assert(s.tip && (s.grade === 1 || s.grade === 2), `${s.id} tip/grade`);
}

// Answers match the arithmetic in the question text for plain number sentences.
for (const s of P.strands) for (const level of [1, 2, 3]) for (let i = 0; i < 500; i++) {
  const q = s.gen(level);
  const m = q.text.match(/^(\d+) ([+−]) (\d+) = \?$/);
  if (m) assert(String(m[2] === "+" ? +m[1] + +m[3] : +m[1] - +m[3]) === q.answer, `${s.id} ${q.text} -> ${q.answer}`);
}

// Check-up placement
assert(P.placeFromCheck(true, true).done === true, "both right -> powered up");
assert(P.placeFromCheck(true, false).level === 2, "easy only -> level 2");
assert(P.placeFromCheck(false, false).level === 1, "none -> level 1");

// Focus is the first strand, in order, not powered up
const prog = { "pu-count": { done: true, due: 3 }, "pu-facts10": { done: false, level: 1 } };
assert(P.focusStrand(prog).id === "facts10", "focus");

// Level steps: 3 right in a row up, 2 wrong in a row down, level 3 + 3 right = done
const st = { level: 1 }, run = { right: 0, wrong: 0 };
P.stepLevel(st, true, run); P.stepLevel(st, true, run);
assert(P.stepLevel(st, true, run) === "up" && st.level === 2, "level up");
P.stepLevel(st, false, run);
assert(P.stepLevel(st, false, run) === "down" && st.level === 1, "level down");
st.level = 3; run.right = 0; run.wrong = 0;
P.stepLevel(st, true, run); P.stepLevel(st, true, run);
assert(P.stepLevel(st, true, run) === "done" && st.done, "done at level 3");

// Spaced review: due strands first; gaps grow; two slips reopen the strand
const p2 = { "pu-count": { done: true, due: 5 }, "pu-facts10": { done: true, due: 2 } };
assert(P.reviewPick(p2, 3).strand.id === "facts10" && P.reviewPick(p2, 3).due, "due review picked");
assert(P.reviewPick(p2, 1).due === false, "nothing due -> interleaved, not due");
assert(P.reviewPick({}, 1) === null, "no review before anything is powered up");
const r = P.powerUp({}, 0);
assert(r.due === 1, "first review after 1 mission");
P.afterReview(r, true, 1); assert(r.due === 3, "then 2 more");
P.afterReview(r, true, 3); assert(r.due === 7, "then 4 more");
P.afterReview(r, false, 7); assert(r.due === 8 && r.done, "slip comes back soon");
P.afterReview(r, false, 8); assert(!r.done && r.level === 2, "two slips reopen");

// Picture models
assert(/<svg/.test(P.svg.baseTenSvg(347)) && /<svg/.test(P.svg.coinsSvg([100, 25, 10, 5, 1])), "svgs");

console.log(process.exitCode ? "boost tests FAILED" : `boost: ${P.strands.length} strands checked, all good`);
