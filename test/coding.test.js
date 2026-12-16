// Checks every coding level: the maps are valid, the model answer wins on every board within the block limit,
// each bug program really has a bug, and the Python view and the Python reader agree with each other.
// Run with: node test/coding.test.js
const CQ = require("../coding.js");
const { units, levels, simulate, runAll, count, flatten, starsFor, toPython, parsePython, mapsOf } = CQ;

let failures = 0;
const fail = (l, msg) => { failures++; console.error(`${l.id}: ${msg}`); };
const ids = new Set();
const ops = (prog) => (prog || []).flatMap((b) => (typeof b === "string" ? [b] : [b.op, ...ops(b.body), ...ops(b.else)]));
const conds = (prog) => (prog || []).flatMap((b) => (typeof b === "string" ? [] : [b.cond, ...conds(b.body), ...conds(b.else)].filter(Boolean)));
const depth = (prog) => Math.max(0, ...(prog || []).map((b) => (typeof b === "string" ? 0 : 1 + Math.max(depth(b.body), depth(b.else)))));
const pyText = (prog, fn) => toPython(prog, fn).map((x) => x.text).join("\n");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const l of levels) {
  const u = l.unit;
  if (ids.has(l.id)) fail(l, "duplicate id");
  ids.add(l.id);
  for (const map of mapsOf(l)) {
    const flat = map.join("");
    const robots = (flat.match(/[R<>^v]/g) || []).length;
    if (robots !== 1) fail(l, `needs exactly 1 robot, has ${robots}`);
    const stars = (flat.match(/G/g) || []).length;
    if (u.predict ? stars > 1 : stars !== 1) fail(l, "needs exactly 1 star");
    if (/[^.#GgR<>^v]/.test(flat)) fail(l, "unknown letter in map");
    if (new Set(map.map((r) => r.length)).size !== 1) fail(l, "rows have different lengths");
  }
  const fn = l.solutionFn;
  if (u.predict) {
    const r = simulate(l, l.solution, fn);
    if (!["short", "win"].includes(r.result)) fail(l, `the code to read should end calmly, not with ${r.result}`);
    const s = CQ.parse(l.map).start;
    if (r.end.r === s.r && r.end.c === s.c) fail(l, "the robot should end somewhere new");
  } else {
    const all = runAll(l, l.solution, fn);
    if (all.result !== "win") fail(l, `model answer does not win on board ${all.board + 1} (${all.result})`);
  }
  const n = count(l.solution) + count(fn);
  if (l.max && n > l.max) fail(l, `model answer uses ${n} blocks, limit is ${l.max}`);
  if (starsFor(l, n) !== 3) fail(l, "model answer should earn 3 stars");
  if (!u.text && !u.predict) {
    for (const op of ops(l.solution).concat(ops(fn))) if (!u.blocks.includes(op)) fail(l, `answer uses ${op}, which the unit doesn't offer`);
    for (const c of conds(l.solution).concat(conds(fn))) if (!(u.conds || []).includes(c)) fail(l, `answer asks ${c}, which the unit doesn't offer`);
    if (!u.nest && depth(l.solution) > 1) fail(l, "loop inside a loop in a unit without nesting");
  }
  if (fn && !u.fn && !u.text && !u.predict) fail(l, "has a function but the unit has no function box");
  if (l.start) {
    const r = runAll(l, l.start, l.startFn);
    if (r.result === "win") fail(l, "the bug program already wins");
    if (l.max && count(l.start) > l.max) fail(l, "bug program is over the block limit");
  }
  if (l.startFn && l.max && count(l.startFn) + count(l.solution) > l.max) fail(l, "the given function leaves no room");
  if (l.startText) {
    const p = parsePython(l.startText);
    if (p.error) fail(l, `start code doesn't parse: line ${p.line}: ${p.error}`);
    else if (runAll(l, p.prog, p.fn).result === "win") fail(l, "the start code already wins");
  }
  // Every advanced program can be shown as Python, and reading that Python back gives the same program.
  if (u.tier === 2) {
    const back = parsePython(pyText(l.solution, fn));
    if (back.error) fail(l, `Python view doesn't parse back: line ${back.line}: ${back.error}\n${pyText(l.solution, fn)}`);
    else if (!same(back.prog, l.solution) || !same(back.fn || undefined, fn)) fail(l, "Python view reads back as a different program");
  }
  // Block limits must matter: walking it one step per block must take more blocks than the limit.
  if (l.max) {
    const r = simulate(l, l.solution, fn, 0);
    const moves = r.frames.filter((f) => f.path && !f.think).length;
    if (moves <= l.max) fail(l, `can be solved without loops (${moves} plain steps, limit ${l.max})`);
  }
  // Beginner units: no wasted blocks after reaching the star.
  if (!u.tier && !l.max && flatten(l.solution).length !== simulate(l, l.solution).frames.length - 1) fail(l, "model answer has extra steps after the star");
}

// Multi-board levels: the boards must differ, so the same plain list of moves can't win them all.
for (const l of levels.filter((x) => x.maps)) {
  if (new Set(l.maps.map((m) => m.join("/"))).size !== l.maps.length) fail(l, "two boards are the same");
}

// Engine checks.
const t = levels[0];
const check = (ok, msg) => { if (!ok) { failures++; console.error(msg); } };
check(simulate(t, ["left"]).result === "bump", "walking off the edge should bump");
check(simulate(t, ["right"]).result === "short", "stopping early should be short");
const ifl = levels.find((l) => l.id === "ifgem-1");
check(simulate(ifl, ["grab"]).result === "nogem", "picking up where there is no gem should be nogem");
check(simulate(ifl, ["fwd", "fwd", "fwd", "fwd"]).result === "gems", "skipping gems in grab units should leave gems");
check(simulate(ifl, [{ op: "until", body: ["turnLeft"] }]).result === "forever", "a loop that never reaches the star should be forever");
check(simulate(ifl, ["fwdI"]).result === "noi", "Go i outside a counting loop should be noi");

// Python reader: friendly errors with the right line.
const err = (code, line, bit) => {
  const r = parsePython(code);
  check(r.error && r.line === line && (!bit || r.error.includes(bit)), `expected error on line ${line} (${bit}) for:\n${code}\ngot: ${JSON.stringify(r)}`);
};
err("forward()\nfor step in range(3)\n    forward()", 2, ":");
err("for step in range(3):\nforward()", 1, "pushed in");
err("forward()\n    forward()", 2, "too far");
err("fowrard()", 1, "forward");
err("Forward()", 1, "forward");
err("forward", 1, "( )");
err("else:\n    forward()", 1, "if");
err("forward(3)", 1, "one square");
err("def my_move():\n    my_move()\nmy_move()", 2, "itself");
check(same(parsePython("# my code\nfor step in range(2):\n\tforward()\n\n  # done\nturn_left()").prog, [{ op: "repeat", n: 2, body: ["fwd"] }, "turnLeft"]), "tabs, comments and blank lines should be fine");
check(same(parsePython("if path_ahead():\n  forward()\nelse:\n  turn_right()").prog, [{ op: "ifelse", cond: "pathAhead", body: ["fwd"], else: ["turnRight"] }]), "two-space indents and else should work");

const lo = parsePython("def my_move():\n    if gem_here():\n        pick_up()\n    else:\n        forward()\nmy_move()").lineOf;
check(lo["f0"] === 2 && lo["f0-0"] === 3 && lo["f0-e0"] === 5 && lo["0"] === 6, `line numbers of blocks are wrong: ${JSON.stringify(lo)}`);

console.log(failures ? `${failures} problem(s)` : `All ${levels.length} coding levels in ${units.length} units OK`);
process.exit(failures ? 1 : 0);
