// Checks every coding level: the map is valid, the model answer wins within the block limit,
// and each Bug hunt program really has a bug.
// Run with: node test/coding.test.js
const { units, levels, simulate, count, starsFor } = require("../coding.js");

let failures = 0;
const fail = (l, msg) => { failures++; console.error(`${l.id}: ${msg}`); };
const ids = new Set();
const ops = (prog) => prog.flatMap((b) => (typeof b === "string" ? [b] : ["repeat", ...ops(b.body)]));
const depth = (prog) => Math.max(0, ...prog.map((b) => (typeof b === "string" ? 0 : 1 + depth(b.body))));

for (const l of levels) {
  if (ids.has(l.id)) fail(l, "duplicate id");
  ids.add(l.id);
  const flat = l.map.join("");
  const robots = (flat.match(/[R<>^v]/g) || []).length;
  if (robots !== 1) fail(l, `needs exactly 1 robot, has ${robots}`);
  if ((flat.match(/G/g) || []).length !== 1) fail(l, "needs exactly 1 star");
  if (/[^.#GgR<>^v]/.test(flat)) fail(l, "unknown letter in map");
  if (new Set(l.map.map((r) => r.length)).size !== 1) fail(l, "rows have different lengths");
  const res = simulate(l, l.solution);
  if (res.result !== "win") fail(l, `model answer does not win (${res.result})`);
  if (l.max && count(l.solution) > l.max) fail(l, `model answer uses ${count(l.solution)} blocks, limit is ${l.max}`);
  if (starsFor(l, count(l.solution)) !== 3) fail(l, "model answer should earn 3 stars");
  for (const op of ops(l.solution)) if (!l.unit.blocks.includes(op)) fail(l, `answer uses ${op}, which the unit doesn't offer`);
  if (!l.unit.nest && depth(l.solution) > 1) fail(l, "loop inside a loop in a unit without nesting");
  if (l.start) {
    const r = simulate(l, l.start);
    if (r.result === "win") fail(l, "the bug program already wins");
    if (l.max && count(l.start) > l.max) fail(l, "bug program is over the block limit");
  }
  // The last step must be the one that wins (no wasted blocks after reaching the star).
  if (!l.max && res.result === "win" && res.frames.length - 1 !== require("../coding.js").flatten(l.solution).length) fail(l, "model answer has extra steps after the star");
}
// Loop levels must really need a loop: the shortest program without loops must be over the limit.
for (const l of levels.filter((x) => x.max)) {
  const plain = require("../coding.js").flatten(l.solution).length;
  if (plain <= l.max) fail(l, `can be solved without a loop (${plain} plain blocks, limit ${l.max})`);
}
// Basic engine checks.
const t = levels[0];
if (simulate(t, ["left"]).result !== "bump") { failures++; console.error("walking off the edge should bump"); }
if (simulate(t, ["right"]).result !== "short") { failures++; console.error("stopping early should be short"); }

console.log(failures ? `${failures} problem(s)` : `All ${levels.length} coding levels in ${units.length} units OK`);
process.exit(failures ? 1 : 0);
