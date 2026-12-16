// Code Quest: beginner coding puzzles. A kid builds a program out of blocks and runs it
// to move a robot to the star. Works in the browser (window.CodingQuest) and in Node for tests.
//
// The units follow the order used by Code.org's CS Fundamentals courses for 1st to 3rd grade:
// sequencing first, then debugging, then loops, then turning (relative directions), then
// loops with turns and loops inside loops.
//
// Map letters: . path   # tree (can't walk there)   G star (the goal)   g gem (pick up all of them first)
//   R robot (arrow units)   > < ^ v robot facing that way (turning units)
(function (root) {
  const units = [
    {
      id: "arrows", icon: "➡️", name: "Arrow steps",
      lesson: "A program is a list of steps. The robot does them in order, one at a time.",
      blocks: ["up", "down", "left", "right"],
      levels: [
        { map: ["R.G"], solution: ["right", "right"] },
        { map: ["R..", "..G"], solution: ["right", "right", "down"] },
        { map: ["G..", "...", "..R"], solution: ["up", "up", "left", "left"] },
        { map: ["R#G", "..."], solution: ["down", "right", "right", "up"] },
        { map: ["Rg.", "#.#", "..G"], solution: ["right", "down", "down", "right"] },
        { map: ["R.#..", "#.#.#", "#...#", "###.G"], solution: ["right", "down", "down", "right", "right", "down", "right"] },
        { map: ["g..#G", ".#.#.", "R#..."], solution: ["up", "up", "right", "right", "down", "down", "right", "right", "up", "up"] },
      ],
    },
    {
      id: "bugs", icon: "🐞", name: "Bug hunt",
      lesson: "A bug is a mistake in a program. Run it, watch where the robot goes wrong, and fix that block.",
      blocks: ["up", "down", "left", "right"],
      levels: [
        { map: ["R..G"], start: ["right", "right", "up"], solution: ["right", "right", "right"] },
        { map: ["R..", "#.G"], start: ["right", "down", "down"], solution: ["right", "down", "right"] },
        { map: ["R.#", "..G"], start: ["right", "right", "down", "right"], solution: ["right", "down", "right"] },
        { map: ["G.#", "..#", "#.R"], start: ["left", "up", "up", "right"], solution: ["left", "up", "up", "left"] },
        { map: ["Rg.", "..#", "g.G"], start: ["right", "down", "down", "left", "left", "right", "right"], solution: ["right", "down", "down", "left", "right", "right"] },
        { map: ["R..#", "#.#.", "#...", "##.G"], start: ["right", "down", "right", "right", "left", "down"], solution: ["right", "down", "down", "right", "right", "down"] },
      ],
    },
    {
      id: "loops", icon: "🔁", name: "Loops",
      lesson: "A loop repeats the blocks inside it. Put blocks in a Repeat block so you don't have to drag the same block again and again.",
      blocks: ["up", "down", "left", "right", "repeat"],
      levels: [
        { map: ["R....G"], max: 2, solution: [rep(5, ["right"])] },
        { map: ["R", ".", ".", ".", "G"], max: 2, solution: [rep(4, ["down"])] },
        { map: ["R.##", "#..#", "##..", "###G"], max: 3, solution: [rep(3, ["right", "down"])] },
        { map: ["R.....", "#####.", "#####.", "#####G"], max: 4, solution: [rep(5, ["right"]), rep(3, ["down"])] },
        { map: ["####.G", "###..#", "##..##", "#..###", "..####", "R#####"], max: 3, solution: [rep(5, ["up", "right"])] },
        { map: ["g...g", ".###.", ".###.", "R###G"], max: 6, solution: [rep(3, ["up"]), rep(4, ["right"]), rep(3, ["down"])] },
        { map: ["g#g#g#g##", "R.......G"], max: 5, solution: [rep(4, ["up", "down", "right", "right"])] },
      ],
    },
    {
      id: "turns", icon: "↪️", name: "Turn and go",
      lesson: "Now the robot looks one way. Go moves it forward. Turning spins it in place but does not move it.",
      blocks: ["fwd", "turnLeft", "turnRight"],
      levels: [
        { map: [">..G"], solution: ["fwd", "fwd", "fwd"] },
        { map: [">.#", "#.#", "#G#"], solution: ["fwd", "turnRight", "fwd", "fwd"] },
        { map: ["G#", ".#", ".<"], solution: ["fwd", "turnRight", "fwd", "fwd"] },
        { map: ["..G", ".##", "^##"], solution: ["fwd", "fwd", "turnRight", "fwd", "fwd"] },
        { map: [">g.", "##.", "Gg."], solution: ["fwd", "fwd", "turnRight", "fwd", "fwd", "turnRight", "fwd", "fwd"] },
        { map: ["v#...", ".#.#.", "...#G"], solution: ["fwd", "fwd", "turnLeft", "fwd", "fwd", "turnLeft", "fwd", "fwd", "turnRight", "fwd", "fwd", "turnRight", "fwd", "fwd"] },
      ],
    },
    {
      id: "loopturns", icon: "🌀", name: "Loop master",
      lesson: "Loops work with turns too. You can even put a loop inside a loop!",
      blocks: ["fwd", "turnLeft", "turnRight", "repeat"],
      nest: true,
      levels: [
        { map: [">......G"], max: 2, solution: [rep(7, ["fwd"])] },
        { map: ["####G", "###..", "##..#", "#..##", ">.###"], max: 5, solution: [rep(4, ["fwd", "turnLeft", "fwd", "turnRight"])] },
        { map: ["g..g", ".##.", ".##.", "^##G"], max: 5, solution: [rep(3, ["fwd", "fwd", "fwd", "turnRight"])] },
        { map: ["g...g", ".###.", ".###.", ".###.", "^###G"], max: 4, solution: [rep(3, [rep(4, ["fwd"]), "turnRight"])] },
      ],
    },
    // ---------- Real coder units (3rd grade and up) ----------
    // Order follows Code.org CS Fundamentals Courses C to E (grades 2 to 4): conditionals, while loops,
    // if/else, functions, then for loops with a counting variable. Every block program is shown next to
    // the same program in Python, and the last three units move to text code using the PRIMM steps
    // (Predict, Run, Investigate, Modify, Make): read code and predict, change code, then write it.
    {
      id: "ifgem", icon: "🤔", name: "If", tier: 2, grab: true, nest: true, py: true, conds: ["gem"],
      lesson: "Now the robot only picks up a gem when you tell it to. An If block asks a question: IF there is a gem here, THEN pick it up. One program has to work on every board!",
      blocks: ["fwd", "turnLeft", "turnRight", "grab", "repeat", "if"],
      levels: [
        { map: [">g.gG"], solution: ["fwd", "grab", "fwd", "fwd", "grab", "fwd"], goal: "New block: ✋ Pick up. Grab both gems 💎, then go to the star ⭐." },
        { maps: [[">gg.G"], [">.g.G"]], max: 4, solution: [rep(4, ["fwd", iff("gem", ["grab"])])] },
        { maps: [[">g.g.gG"], [">.g.g.G"], [">gg..gG"]], max: 4, solution: [rep(6, ["fwd", iff("gem", ["grab"])])] },
        { maps: [[">g.g", "###.", "###g", "###G"], [">.g.", "###g", "###.", "###G"]], solution: [rep(2, [rep(3, ["fwd", iff("gem", ["grab"])]), "turnRight"])] },
        { maps: [["####G", "###.g", "##g.#", "#..##", ">g###"], ["####G", "###gg", "##..#", "#gg##", ">.###"]], max: 9, solution: [rep(4, ["fwd", iff("gem", ["grab"]), "turnLeft", "fwd", iff("gem", ["grab"]), "turnRight"])] },
        { maps: [[">gg..", "####.", "####g", "####.", "Gg.g."], [">...g", "####g", "####.", "####g", "G...g"], [">..g.", "####.", "####.", "####.", "Ggg.."]], max: 6, solution: [rep(3, [rep(4, ["fwd", iff("gem", ["grab"])]), "turnRight"])] },
      ],
    },
    {
      id: "until", icon: "♾️", name: "Repeat until", tier: 2, grab: true, nest: true, py: true, conds: ["gem"],
      lesson: "Repeat until ⭐ keeps going until the robot reaches the star. You don't have to count! In Python it's called a while loop.",
      blocks: ["fwd", "turnLeft", "turnRight", "grab", "until", "if"],
      levels: [
        { maps: [[">..G"], [">.....G"]], max: 2, solution: [until(["fwd"])] },
        { maps: [["###G", "##..", "#..#", ">.##"], ["#####G", "####..", "###..#", "##..##", "#..###", ">.####"]], max: 5, solution: [until(["fwd", "turnLeft", "fwd", "turnRight"])] },
        { maps: [[">g..gG"], [">.gg..gG"]], max: 4, solution: [until(["fwd", iff("gem", ["grab"])])] },
        { map: [">.g.gG"], start: [until([iff("gem", ["grab"])])], solution: [until(["fwd", iff("gem", ["grab"])])], goal: "This program has a bug 🐞: the robot gets stuck in a loop forever! Run it, then fix it." },
        { maps: [["####G", "###..", "##.g#", "#.g##", ">.###"], ["##G", "#..", ">g#"]], max: 7, solution: [until(["fwd", iff("gem", ["grab"]), "turnLeft", "fwd", "turnRight"])] },
      ],
    },
    {
      id: "ifelse", icon: "🧭", name: "If / else mazes", tier: 2, nest: true, py: true, conds: ["pathAhead", "pathLeft", "pathRight"],
      lesson: "The robot can look around: is there a path ahead, to the left, to the right? IF yes do one thing, ELSE do another. Smart programs can solve mazes they have never seen!",
      blocks: ["fwd", "turnLeft", "turnRight", "until", "if", "ifelse"],
      levels: [
        { maps: [[">...", "###.", "G..."], [">..", "##.", "##.", "#G."]], max: 4, solution: [until(["fwd", iff("pathRight", ["turnRight"])])] },
        { maps: [[">..##", "##.#G", "##..."], ["#....", "#.##.", ">.##G"]], max: 6, solution: [until(["fwd", iff("pathRight", ["turnRight"]), iff("pathLeft", ["turnLeft"])])] },
        { maps: [[">....", "####.", "G###.", "....."], [">..", "##.", "##.", "##.", "G.."]], max: 4, solution: [until([ifelse("pathAhead", ["fwd"], ["turnRight"])])] },
        { maps: [["##....##", "##.##.##", ">..##.##", "#####.##", "#####..G"], [">...####", "###.#..G", "###...##"]], max: 6, solution: [until([ifelse("pathAhead", ["fwd"], [ifelse("pathLeft", ["turnLeft"], ["turnRight"])])])] },
        { maps: [[">.#....", "#...##.", "#.#..#.", "#.##.#.", "#....#G"], [">...#G", "##.#..", "#..#.#", "#.##.#", "#....#"]], max: 8,
          solution: [until([ifelse("pathRight", ["turnRight", "fwd"], [ifelse("pathAhead", ["fwd"], ["turnLeft"])])])],
          goal: "A real maze! Tip: keep your right hand on the wall. If there's a path on the right, turn right and go. Else go ahead if you can. Else turn left." },
      ],
    },
    {
      id: "func", icon: "✨", name: "Functions", tier: 2, grab: true, nest: true, py: true, fn: true,
      lesson: "A function is your own new block. Teach it once in ✨ My move, then use it as many times as you like. In Python you make it with def.",
      blocks: ["fwd", "turnLeft", "turnRight", "grab", "repeat", "call"],
      levels: [
        { map: ["#g#g##", ">....G"], max: 14, startFn: ["turnLeft", "fwd", "grab", "turnRight", "turnRight", "fwd", "turnLeft"], solutionFn: ["turnLeft", "fwd", "grab", "turnRight", "turnRight", "fwd", "turnLeft"],
          solution: ["fwd", "call", "fwd", "fwd", "call", "fwd", "fwd"], goal: "✨ My move already knows how to grab a gem from a nook. Use the ✨ block in your program to grab both gems, then go to the star." },
        { map: ["#gg##g#", ">.....G"], max: 16, solutionFn: ["turnLeft", "fwd", "grab", "turnRight", "turnRight", "fwd", "turnLeft"], solution: ["fwd", "call", "fwd", "call", "fwd", "fwd", "fwd", "call", "fwd"], goal: "Now teach ✨ My move yourself: tap the ✨ My move box first, then add blocks to it." },
        { map: ["##g#g#g#", ">......G"], max: 12, solutionFn: ["turnLeft", "fwd", "grab", "turnRight", "turnRight", "fwd", "turnLeft"], solution: [rep(3, ["fwd", "fwd", "call"]), "fwd"] },
        { map: ["#g##g#", "#g##g#", ">....G"], max: 17, solutionFn: ["turnLeft", rep(2, ["fwd", "grab"]), rep(2, ["turnRight"]), rep(2, ["fwd"]), "turnLeft"], solution: ["fwd", "call", "fwd", "fwd", "fwd", "call", "fwd"] },
        { map: ["######gG", "#####g.#", "##g...##", "#g.#####", ">.######"], max: 13, solutionFn: ["fwd", "turnLeft", "fwd", "grab", "turnRight"], solution: ["call", "call", "fwd", "fwd", "call", "call", "fwd"] },
      ],
    },
    {
      id: "count", icon: "🔢", name: "Counting loops", tier: 2, nest: true, py: true,
      lesson: "A counting loop has a variable called i that remembers a number. The first time round i is 1, then 2, then 3... Go i steps uses that number, so the robot walks further each time!",
      blocks: ["fwd", "fwdI", "turnLeft", "turnRight", "for"],
      levels: [
        { map: [">.....G"], max: 2, solution: [forI(3, ["fwdI"])], goal: "Watch i count up: 1 step, then 2, then 3. Get to the star with 2 blocks." },
        { map: ["##########G", "######.....", "###....####", "#...#######", ">.#########"], max: 5, solution: [forI(4, ["fwdI", "turnLeft", "fwd", "turnRight"])] },
        { map: ["G####", ".####", ".#...", ".#^#.", ".###.", "....."], max: 3, solution: [forI(6, ["fwdI", "turnRight"])] },
        { map: [">.#####", "#...###", "###.###", "###....", "######.", "######.", "######G"], max: 5, solution: [forI(3, ["fwdI", "turnRight", "fwdI", "turnLeft"])] },
        { map: ["####.....", "####.###.", "####^###.", "########.", "########.", "########.", "G........"], max: 4, solution: [forI(4, ["fwdI", "fwdI", "turnRight"])] },
      ],
    },
    {
      id: "predict", icon: "👀", name: "Read the code", tier: 2, predict: true, grab: true,
      lesson: "Real coders read code in their head. Read the Python, then tap the square where you think the robot will stop. Then run it to check!",
      blocks: [],
      levels: [
        { map: ["....", ">...", "....", "...."], solution: ["fwd", "fwd", "turnRight", "fwd"] },
        { map: [".....", ".....", "..>..", ".....", "....."], solution: [rep(3, ["fwd", "turnLeft"])] },
        { map: ["......", ">.....", "......", "......", "......"], solution: [rep(2, ["fwd", "fwd", "turnRight"]), "fwd"] },
        { map: [">..#.", "....#", ".....", "....."], solution: [rep(5, [ifelse("pathAhead", ["fwd"], ["turnRight"])])] },
        { map: [".....", ".....", ".....", ".....", "..>.."], solution: [forI(3, ["fwdI", "turnLeft"])] },
        { map: [".....", ".....", ".....", ".....", "^...."], solutionFn: ["fwd", "turnRight", "fwd", "turnLeft"], solution: ["call", "call", "fwd"] },
      ],
    },
    {
      id: "modify", icon: "✏️", name: "Change the code", tier: 2, text: true, grab: true,
      lesson: "Now you edit real Python code! Change the code so the robot gets to the star. Tap a line to put your cursor there, or use the buttons.",
      blocks: [],
      levels: [
        { map: [">...G"], startText: "for step in range(2):\n    forward()\n", solution: [rep(4, ["fwd"])], goal: "Change one number so the robot reaches the star." },
        { map: [">..", "##.", "##G"], startText: "forward()\nforward()\nturn_left()\nforward()\nforward()\n", solution: ["fwd", "fwd", "turnRight", "fwd", "fwd"], goal: "The robot turns the wrong way. Fix one line." },
        { map: [">..", "##.", "G.."], startText: "for step in range(3):\n    forward()\n    forward()\nturn_right()\n", solution: [rep(3, ["fwd", "fwd", "turnRight"])], goal: "turn_right() should happen every time round the loop. Push it in (indent it) so it's inside the loop." },
        { map: [">.g.gG"], startText: "while not at_star():\n    forward()\n    if gem_here():\n        forward()\n", solution: [until(["fwd", iff("gem", ["grab"])])], goal: "The robot walks past the gems. Change one command so it picks them up." },
        { map: [">...", "###.", "#G.."], startText: "while not at_star():\n    if path_ahead():\n        forward()\n    else:\n        turn_left()\n", solution: [until([ifelse("pathAhead", ["fwd"], ["turnRight"])])], goal: "This program never finishes! Run it and see why, then fix it." },
        { map: ["....", ".##.", ".#>.", ".###", "G###"], startText: "for i in range(1, 3):\n    forward(i)\n    turn_left()\n", solution: [forI(4, ["fwdI", "turnLeft"])], goal: "The robot stops too soon. Change a number so i counts up to 4." },
      ],
    },
    {
      id: "write", icon: "⌨️", name: "Write the code", tier: 2, text: true, grab: true,
      lesson: "Write your own Python from scratch! Use the buttons or the keyboard. Remember: lines inside a loop, if or def are pushed in with ⇥.",
      blocks: [],
      levels: [
        { map: [">..G"], solution: ["fwd", "fwd", "fwd"], goal: "Write code to move the robot to the star." },
        { map: [">.......G"], max: 2, solution: [rep(8, ["fwd"])], goal: "Get to the star with only 2 lines. Use a for loop!" },
        { map: ["##G", "##.", "##.", ">.."], solution: ["fwd", "fwd", "turnLeft", "fwd", "fwd", "fwd"] },
        { maps: [[">.g.gG"], [">gg...G"]], max: 4, solution: [until(["fwd", iff("gem", ["grab"])])], goal: "Pick up every gem 💎 on both boards. Try while not at_star(): and if gem_here():" },
        { maps: [[">....", "####.", "G###.", "....."], [">..", "##.", "##.", "##.", "G.."]], max: 4, solution: [until([ifelse("pathAhead", ["fwd"], ["turnRight"])])], goal: "One program for both boards. Use while, if and else." },
        { map: ["#gg##g#", ">.....G"], max: 16, solutionFn: ["turnLeft", "fwd", "grab", "turnRight", "turnRight", "fwd", "turnLeft"], solution: ["fwd", "call", "fwd", "call", "fwd", "fwd", "fwd", "call", "fwd"], goal: "Make a function with def my_move(): to grab a gem from a nook, then use it." },
        { map: ["G####", ".####", ".#...", ".#^#.", ".###.", "....."], max: 3, solution: [forI(6, ["fwdI", "turnRight"])], goal: "A spiral! Use for i in range(1, ...): and forward(i) in 3 lines." },
      ],
    },
  ];
  function rep(n, body) { return { op: "repeat", n, body }; }
  function until(body) { return { op: "until", body }; }
  function iff(cond, body) { return { op: "if", cond, body }; }
  function ifelse(cond, body, other) { return { op: "ifelse", cond, body, else: other }; }
  function forI(n, body) { return { op: "for", n, body }; }

  const MOVES = { up: [-1, 0], right: [0, 1], down: [1, 0], left: [0, -1] };
  const TURN_ORDER = ["up", "right", "down", "left"];
  const FACING = { R: "right", ">": "right", "<": "left", "^": "up", v: "down" };
  const CONTAINERS = ["repeat", "until", "if", "ifelse", "for"];
  const isContainer = (b) => typeof b === "object" && CONTAINERS.includes(b.op);
  const mapsOf = (level) => level.maps || [level.map];

  function parse(map) {
    const out = { rows: map.length, cols: Math.max(...map.map((r) => r.length)), start: null, goal: null, gems: [], trees: [] };
    map.forEach((row, r) => [...row].forEach((ch, c) => {
      if (FACING[ch]) out.start = { r, c, dir: FACING[ch] };
      else if (ch === "G") out.goal = { r, c };
      else if (ch === "g") out.gems.push(`${r},${c}`);
      else if (ch === "#") out.trees.push(`${r},${c}`);
    }));
    return out;
  }

  // Number of blocks in a program; a container (Repeat, If, ...) counts as one block plus the blocks inside it.
  function count(prog) {
    return (prog || []).reduce((n, b) => n + 1 + (isContainer(b) ? count(b.body) + count(b.else) : 0), 0);
  }
  const opOf = (b) => (typeof b === "string" ? b : b.op);

  // Turn a program of plain moves and Repeats into single steps (used by the tests for the beginner units).
  function flatten(prog, path = [], out = []) {
    prog.forEach((b, i) => {
      const p = path.concat(String(i));
      if (opOf(b) === "repeat") {
        for (let k = 0; k < b.n && out.length < 1000; k++) flatten(b.body, p, out);
      } else out.push({ op: opOf(b), path: p });
    });
    return out;
  }

  // Run a program on one board. Returns every frame (for the animation) and how it ended:
  //   win | bump (hit a tree or the edge) | gems (on the star but gems left) | short (stopped early)
  //   nogem (picked up where there is no gem) | forever (a loop that never ends) | noi (used i outside a counting loop)
  // A block's path is a list like ["2", "e0"]: block 2 of the main program, then block 0 of its "else" part.
  // Paths into the function start with "f" ("f1" is block 1 of the function).
  // fn is the body of the kid's function (my_move), used by the "call" block.
  const MAX_STEPS = 300, MAX_OPS = 3000;
  function simulate(level, prog, fn, mapIndex = 0) {
    const map = mapsOf(level)[mapIndex];
    const m = parse(map);
    const grabMode = !!(level.unit && level.unit.grab);
    const gemsLeft = new Set(m.gems);
    let { r, c, dir } = m.start;
    const frames = [{ r, c, dir, got: [] }];
    let steps = 0, ops = 0, depth = 0, lastPath = null, i;
    const STOP = {};
    let result = null, stopPath = null;
    const stop = (res, path) => { result = res; stopPath = path; throw STOP; };
    const wall = (rr, cc) => rr < 0 || cc < 0 || rr >= m.rows || cc >= m.cols || (map[rr][cc] || "#") === "#";
    const turn = (d, by) => TURN_ORDER[(TURN_ORDER.indexOf(d) + by + 4) % 4];
    const pathTo = (d) => { const v = MOVES[d]; return !wall(r + v[0], c + v[1]); };
    const onGoal = () => !!m.goal && r === m.goal.r && c === m.goal.c;
    const checkWin = (path) => { if (onGoal() && gemsLeft.size === 0) stop("win", path); };
    const COND = {
      gem: () => gemsLeft.has(`${r},${c}`),
      pathAhead: () => pathTo(dir),
      pathLeft: () => pathTo(turn(dir, -1)),
      pathRight: () => pathTo(turn(dir, 1)),
    };
    const frame = (path, extra) => frames.push(Object.assign({ r, c, dir, path, got: [], i }, extra));

    function step(op, path) {
      if (++steps > MAX_STEPS) stop("forever", path);
      lastPath = path;
      if (op === "turnLeft" || op === "turnRight") { dir = turn(dir, op === "turnLeft" ? -1 : 1); return frame(path); }
      if (op === "grab") {
        const key = `${r},${c}`;
        if (!gemsLeft.delete(key)) { frame(path, { oops: true }); stop("nogem", path); }
        frame(path, { got: [key] });
        return checkWin(path);
      }
      const d = MOVES[op === "fwd" ? dir : op];
      const nr = r + d[0], nc = c + d[1];
      if (wall(nr, nc)) { frame(path, { bump: { r: nr, c: nc } }); stop("bump", path); }
      r = nr; c = nc;
      if (op !== "fwd") dir = op;
      const key = `${r},${c}`, got = [];
      if (!grabMode && gemsLeft.delete(key)) got.push(key);
      frame(path, { got });
      checkWin(path);
    }

    function runList(list, parent, letter) {
      (list || []).forEach((b, k) => {
        const path = parent.concat(letter + k);
        if (++ops > MAX_OPS) stop("forever", path);
        const op = opOf(b);
        if (op === "repeat") { for (let n = 0; n < b.n; n++) runList(b.body, path, ""); }
        else if (op === "until") {
          while (!onGoal()) {
            if (++ops > MAX_OPS) stop("forever", path);
            runList(b.body, path, "");
          }
        } else if (op === "for") {
          const before = i;
          for (let n = 1; n <= b.n; n++) { i = n; frame(path, { think: true }); runList(b.body, path, ""); }
          i = before;
        } else if (op === "if" || op === "ifelse") {
          const yes = COND[b.cond]();
          frame(path, { think: true, check: yes });
          if (yes) runList(b.body, path, "");
          else if (op === "ifelse") runList(b.else, path, "e");
        } else if (op === "call") {
          if (++depth > 8) stop("forever", path);
          runList(fn, [], "f");
          depth--;
        } else if (op === "fwdI") {
          if (i === undefined) stop("noi", path);
          for (let n = 0; n < i; n++) step("fwd", path);
          if (i === 0) frame(path);
        } else step(op, path);
      });
    }

    try {
      runList(prog, [], "");
      result = onGoal() ? "gems" : "short";
      stopPath = lastPath;
    } catch (e) {
      if (e !== STOP) throw e;
    }
    return { frames, result, path: stopPath, gemsLeft: gemsLeft.size, end: { r, c } };
  }

  // Run a program on every board of a level. It wins only if it wins on all of them.
  function runAll(level, prog, fn) {
    const runs = mapsOf(level).map((_, k) => simulate(level, prog, fn, k));
    const bad = runs.findIndex((x) => x.result !== "win");
    return { runs, result: bad < 0 ? "win" : runs[bad].result, board: bad, failed: runs[bad] };
  }

  // ---------- Python view: the same program written as text code ----------
  const PY_CMD = { fwd: "forward()", fwdI: "forward(i)", turnLeft: "turn_left()", turnRight: "turn_right()", grab: "pick_up()", call: "my_move()",
    up: "move_up()", down: "move_down()", left: "move_left()", right: "move_right()" };
  const PY_COND = { gem: "gem_here()", pathAhead: "path_ahead()", pathLeft: "path_left()", pathRight: "path_right()" };
  // Returns lines [{ text, path }] so the line that is running can be lit up.
  function toPython(prog, fn) {
    const lines = [];
    const out = (list, parent, letter, ind) => {
      if (!list || !list.length) { lines.push({ text: `${ind}pass`, path: null }); return; }
      list.forEach((b, k) => {
        const path = parent.concat(letter + k);
        const op = opOf(b);
        const deeper = ind + "    ";
        if (op === "repeat") { lines.push({ text: `${ind}for step in range(${b.n}):`, path }); out(b.body, path, "", deeper); }
        else if (op === "until") { lines.push({ text: `${ind}while not at_star():`, path }); out(b.body, path, "", deeper); }
        else if (op === "for") { lines.push({ text: `${ind}for i in range(1, ${b.n + 1}):`, path }); out(b.body, path, "", deeper); }
        else if (op === "if" || op === "ifelse") {
          lines.push({ text: `${ind}if ${PY_COND[b.cond]}:`, path });
          out(b.body, path, "", deeper);
          if (op === "ifelse") { lines.push({ text: `${ind}else:`, path }); out(b.else, path, "e", deeper); }
        } else lines.push({ text: ind + PY_CMD[op], path });
      });
    };
    if (fn) {
      lines.push({ text: "def my_move():", path: null });
      out(fn, [], "f", "    ");
      lines.push({ text: "", path: null });
    }
    if (prog.length) out(prog, [], "", "");
    return lines;
  }

  // ---------- Reading typed Python ----------
  // Understands the small set of commands above. Returns { prog, fn } or { error, line } with a kid-friendly message.
  const CMD_OF = {};
  Object.keys(PY_CMD).forEach((k) => { if (k !== "fwdI") CMD_OF[PY_CMD[k].replace("()", "")] = k; });
  const COND_OF = { gem_here: "gem", path_ahead: "pathAhead", path_left: "pathLeft", path_right: "pathRight" };
  const KNOWN = ["forward", "turn_left", "turn_right", "pick_up", "my_move", "for", "while", "if", "else", "def", "range", "at_star", ...Object.keys(COND_OF)];
  function closest(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, "");
    const dist = (a, b) => {
      const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
      for (let j = 1; j <= b.length; j++) d[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return d[a.length][b.length];
    };
    let best = null, bestD = 3;
    KNOWN.forEach((k) => { const dd = dist(w, k.replace(/_/g, "")); if (dd < bestD) { best = k; bestD = dd; } });
    return best;
  }
  function parsePython(text) {
    const lines = [];
    text.replace(/\t/g, "    ").split("\n").forEach((raw, k) => {
      const noComment = raw.replace(/#.*$/, "").replace(/\s+$/, "");
      if (!noComment.trim()) return;
      lines.push({ n: k + 1, ind: noComment.match(/^ */)[0].length, t: noComment.trim() });
    });
    let pos = 0, fn = null, inFn = false;
    const lineOf = {}; // block path ("0-e1") -> line number, to light up the running line
    const fail = (line, error) => { throw { error, line: line.n }; };

    function block(ind, parentLine, prefix = [], letter = "") {
      const list = [];
      if (pos >= lines.length || lines[pos].ind <= (parentLine ? parentLine.ind : -1)) {
        if (parentLine) fail(parentLine, `After a line ending in : the next line must be pushed in (indented). Tap ⇥ to push it in.`);
      }
      while (pos < lines.length) {
        const L = lines[pos];
        if (L.ind < ind) break;
        if (L.ind > ind) fail(L, "This line is pushed in too far. Lines in the same group must start at the same spot.");
        pos++;
        const t = L.t;
        const here = prefix.concat(letter + list.length);
        const sub = (lt = "") => block(lines[pos] ? lines[pos].ind : ind + 4, L, here, lt);
        if (!/^(else|def)\b/.test(t)) lineOf[here.join("-")] = L.n;
        let x;
        if (/^(for|while|if|else|def)\b/.test(t) && !t.endsWith(":")) fail(L, "Lines that start with for, while, if, else or def need a : at the end.");
        if ((x = t.match(/^for\s+(\w+)\s+in\s+range\(\s*(\d+)\s*\)\s*:$/))) {
          const n = +x[2];
          if (n < 1 || n > 20) fail(L, "Use a number from 1 to 20 in range( ).");
          list.push({ op: "repeat", n, body: sub() });
        } else if ((x = t.match(/^for\s+(\w+)\s+in\s+range\(\s*(\d+)\s*,\s*(\d+)\s*\)\s*:$/))) {
          if (x[1] !== "i") fail(L, "In this game the counting variable is called i, like: for i in range(1, 5):");
          if (x[2] !== "1") fail(L, "Start counting at 1, like: for i in range(1, 5):");
          const n = +x[3] - 1;
          if (n < 1 || n > 20) fail(L, "The second number must be from 2 to 21.");
          list.push({ op: "for", n, body: sub() });
        } else if (/^while\s+not\s+at_star\(\)\s*:$/.test(t)) {
          list.push({ op: "until", body: sub() });
        } else if ((x = t.match(/^if\s+(\w+)\(\)\s*:$/))) {
          if (!COND_OF[x[1]]) fail(L, `I don't know ${x[1]}(). You can ask: gem_here(), path_ahead(), path_left() or path_right().`);
          list.push({ op: "if", cond: COND_OF[x[1]], body: sub() });
        } else if (/^else\s*:$/.test(t)) {
          const prev = list[list.length - 1];
          if (!prev || prev.op !== "if") fail(L, "else: must come right after an if block, lined up with the if.");
          prev.op = "ifelse";
          prev.else = block(lines[pos] ? lines[pos].ind : ind + 4, L, prefix.concat(letter + (list.length - 1)), "e");
        } else if (/^def\s+my_move\(\)\s*:$/.test(t)) {
          if (ind !== 0 || parentLine) fail(L, "def must start at the very left edge.");
          if (fn) fail(L, "You already made my_move. Make it only once.");
          inFn = true;
          fn = block(lines[pos] ? lines[pos].ind : 4, L, [], "f");
          inFn = false;
        } else if (/^def\b/.test(t)) {
          fail(L, "In this game the function is called my_move, like: def my_move():");
        } else if ((x = t.match(/^(\w+)\((\w*)\)$/))) {
          const name = x[1], arg = x[2];
          const op = CMD_OF[name];
          if (!op || ["up", "down", "left", "right"].includes(op)) {
            const guess = closest(name);
            fail(L, `I don't know ${name}().${guess ? ` Did you mean ${guess}()?` : ""}`);
          }
          if (name === "forward" && arg) {
            if (arg !== "i") fail(L, "forward() moves one square. Inside a counting loop, forward(i) moves i squares.");
            list.push("fwdI");
          } else if (arg) fail(L, `${name}() doesn't need anything inside the ( ).`);
          else {
            if (op === "call" && inFn) fail(L, "my_move can't use itself. Put other commands inside it.");
            list.push(op);
          }
        } else {
          const word = (t.match(/^[A-Za-z_]+/) || [""])[0];
          const guess = word && closest(word);
          if (guess && word !== guess) fail(L, `Check the spelling: did you mean ${guess}? Python cares about small letters and _ too.`);
          if (word && CMD_OF[word]) fail(L, `Add ( ) after ${word}, like ${word}()`);
          fail(L, "I don't understand this line. Use the buttons below to add commands.");
        }
      }
      return list;
    }

    try {
      const prog = block(0, null);
      if (!prog.length) return { error: "Write some code first! Use the buttons below.", line: 0 };
      return { prog, fn, lineOf };
    } catch (e) {
      if (e && e.error) return e;
      throw e;
    }
  }

  // Give every level an id ("arrows-1"), a par (blocks in the model answer) and its unit.
  const levels = [];
  units.forEach((u) => u.levels.forEach((l, i) => {
    l.id = `${u.id}-${i + 1}`;
    l.num = i + 1;
    l.unit = u;
    l.par = count(l.solution) + count(l.solutionFn);
    if (u.text) {
      // Typed code is scored in lines; "else:" and "def" lines come free with the blocks they belong to.
      l.parLines = toPython(l.solution, l.solutionFn).filter((x) => x.text.trim()).length;
      if (l.max) l.maxLines = l.max + l.parLines - l.par;
    }
    levels.push(l);
  }));

  const starsFor = (level, blocks) => (blocks <= level.par ? 3 : blocks <= level.par + 2 ? 2 : 1);

  const api = { units, levels, parse, simulate, runAll, count, flatten, starsFor, toPython, parsePython, mapsOf };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.CodingQuest = api;

  // ---------------- Browser UI ----------------
  const BLOCKS = {
    up: { icon: "⬆️", label: "Up", kind: "move" },
    down: { icon: "⬇️", label: "Down", kind: "move" },
    left: { icon: "⬅️", label: "Left", kind: "move" },
    right: { icon: "➡️", label: "Right", kind: "move" },
    fwd: { icon: "🚶", label: "Go", kind: "move" },
    fwdI: { icon: "🚶", label: "Go i steps", kind: "move" },
    turnLeft: { icon: "↺", label: "Turn left", kind: "turn" },
    turnRight: { icon: "↻", label: "Turn right", kind: "turn" },
    grab: { icon: "✋", label: "Pick up", kind: "act" },
    call: { icon: "✨", label: "My move", kind: "fnc" },
    repeat: { icon: "🔁", label: "Repeat", kind: "loop" },
    until: { icon: "♾️", label: "Repeat until ⭐", kind: "loop" },
    for: { icon: "🔢", label: "Count i", kind: "loop" },
    if: { icon: "❓", label: "If", kind: "cond" },
    ifelse: { icon: "❓", label: "If / else", kind: "cond" },
  };
  const COND_LABEL = { gem: "💎 gem here", pathAhead: "⬆️ path ahead", pathLeft: "↰ path on left", pathRight: "↱ path on right" };
  const STEP_MS = 480, THINK_MS = 260;
  const recId = (level) => `code-${level.id}`;
  const starsHtml = (n) => [0, 1, 2].map((i) => (i < n ? "★" : '<span class="off">★</span>')).join("");
  const cheers = ["You did it!", "Great coding!", "Bug-free!", "Robot genius!", "Awesome program!", "Real coder!"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const segIdx = (seg) => Number(seg.replace(/^[fe]/, ""));

  function say(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, "").replace(/_/g, " "));
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech on this device */ }
  }

  function goalText(level) {
    const u = level.unit;
    if (u.predict) return "Read the code. Where will the robot stop? Tap that square, then press Check.";
    const many = mapsOf(level).length > 1;
    const gems = mapsOf(level).some((mp) => parse(mp).gems.length);
    let t = level.goal || "";
    if (!t) {
      if (level.start) t = "This program has a bug 🐞. Run it, find the mistake and fix it.";
      else t = gems ? "Get all the gems 💎, then go to the star ⭐." : "Get the robot to the star ⭐.";
      if (many) t = `One program, ${mapsOf(level).length} boards! ${t} It has to work on every board.`;
    }
    if (u.text && level.maxLines) t += ` Use ${level.maxLines} lines or fewer.`;
    else if (!u.text && level.max) t += ` Use ${level.max} blocks or fewer.`;
    return t;
  }

  // ----- Level list (shown under the "Coding" tab) -----
  // Beginner units for everyone; the "Real coder" units are open for 3rd grade and up, and for
  // younger kids once every beginner level is solved.
  function hub(el, ctx) {
    const solved = (l) => !!(ctx.peek(recId(l)) || {}).bestStars;
    const beginnerDone = levels.filter((l) => !l.unit.tier).every(solved);
    const open2 = (ctx.grade || 0) >= 3 || beginnerDone;
    const tiers = [
      { tier: undefined, title: "🤖 Beginner coder", note: "Blocks, bugs and loops." },
      { tier: 2, title: "🚀 Real coder", note: open2 ? "If, while loops, mazes, functions and variables, then real Python code." : "🔒 Opens when every 🤖 Beginner level has a star." },
    ];
    const html = tiers.map((T) => {
      const tierUnits = units.filter((u) => u.tier === T.tier);
      const locked = T.tier === 2 && !open2;
      const next = locked ? null : tierUnits.flatMap((u) => u.levels).find((l) => !solved(l));
      const body = tierUnits.map((u) => {
        const done = u.levels.filter(solved).length;
        const tiles = u.levels.map((l) => {
          const st = ctx.peek(recId(l));
          const isNext = next === l;
          return `<button class="code-level ${isNext ? "is-next" : ""} ${st && st.bestStars ? "solved" : ""}" data-lid="${l.id}" ${locked ? "disabled" : ""}>
            ${isNext ? '<span class="badge next">👉 Next</span>' : ""}
            <span class="num">${l.num}</span>
            <span class="stars">${starsHtml(st ? st.bestStars : 0)}</span>
          </button>`;
        }).join("");
        return `<section class="code-unit ${locked ? "locked" : ""}">
          <h2><span>${u.icon}</span> ${u.name} <small>${done} / ${u.levels.length}</small></h2>
          <p class="lesson">${esc(u.lesson)} <button class="speak" data-say="${esc(u.lesson)}" aria-label="Read aloud">🔊</button></p>
          <div class="code-levels">${tiles}</div>
        </section>`;
      }).join("");
      return `<div class="code-tier" id="tier-${T.tier || 0}"><h2 class="tier-title">${T.title}</h2><p class="tier-note">${T.note}</p></div>${body}`;
    }).join("");
    // 🐍 Python lab (python.js): opens for 3rd grade and up, or once every Real coder level has a star.
    const PL = root.PyLab;
    const realDone = levels.filter((l) => l.unit.tier === 2).every(solved);
    const openPy = (ctx.grade || 0) >= 3 || realDone;
    const jump = PL ? `<div class="tier-jump"><button data-jump="tier-0">🤖 Beginner</button><button data-jump="tier-2">🚀 Real coder</button><button data-jump="tier-py">🐍 Python lab</button></div>` : "";
    el.innerHTML = `<div class="code-hub">${jump}${html}${PL ? PL.tierHtml(ctx, openPy) : ""}</div>`;
    el.querySelectorAll("[data-jump]").forEach((b) => (b.onclick = () => { const t = el.querySelector(`#${b.dataset.jump}`); if (t) t.scrollIntoView({ behavior: "smooth" }); }));
    if (PL) PL.bindTier(el, ctx);
    el.querySelectorAll(".speak").forEach((b) => (b.onclick = () => say(b.dataset.say)));
    el.querySelectorAll(".code-level[data-lid]:not([disabled])").forEach((b) => (b.onclick = () => play(levels.find((l) => l.id === b.dataset.lid), ctx)));
  }

  // ----- Shared pieces for the play screens -----
  function boardsHtml(level, opts = {}) {
    const maps = mapsOf(level);
    const turning = maps.some((mp) => /[<>^v]/.test(mp.join("")));
    return `<div class="boards" style="--nb:${maps.length}">${maps.map((map, k) => {
      const m = parse(map);
      const cells = [];
      for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
        const ch = map[r][c] || "#";
        const icon = ch === "#" ? "🌳" : ch === "G" ? "⭐" : ch === "g" ? '<span class="gem">💎</span>' : "";
        const tap = opts.tap && ch !== "#" ? "tap" : "";
        cells.push(`<div class="cell ${ch === "#" ? "tree" : ""} ${tap}" data-rc="${r},${c}">${icon}</div>`);
      }
      return `<div class="board-wrap">${maps.length > 1 ? `<div class="board-label">Board ${k + 1}</div>` : ""}
        <div class="board" data-board="${k}" style="--cols:${m.cols};--rows:${m.rows}">
        ${cells.join("")}
        <div class="bot" style="--r:${m.start.r};--c:${m.start.c}"><span class="face">🤖</span>${turning ? `<span class="dir d-${m.start.dir}">▲</span>` : ""}</div>
      </div></div>`;
    }).join("")}</div>`;
  }

  function pyHtml(lines, cls = "") {
    return `<pre class="py ${cls}">${lines.map((x) => `<div class="ln" data-lpath="${x.path ? x.path.join("-") : ""}">${esc(x.text) || " "}</div>`).join("")}</pre>`;
  }

  // Animate one run per board, side by side. light(path) lights up the block or line that is running.
  function animate(app, runs, light, done, speed) {
    const boards = [...app.querySelectorAll(".board")];
    const len = Math.max(...runs.map((x) => x.frames.length));
    let i = 1, timer = null;
    const tick = () => {
      if (i >= len) { light(null); return done(); }
      let think = true, lit = null, iVal;
      runs.forEach((res, k) => {
        const f = res.frames[i];
        if (!f) return;
        const board = boards[k], bot = board.querySelector(".bot"), dirEl = bot.querySelector(".dir");
        if (!f.think) think = false;
        if (!lit && f.path) { lit = f.path; iVal = f.i; }
        if (f.bump) bot.classList.add("bonk");
        else {
          bot.style.setProperty("--r", f.r);
          bot.style.setProperty("--c", f.c);
          f.got.forEach((key) => { const g = board.querySelector(`[data-rc="${key}"] .gem`); if (g) g.classList.add("got"); });
        }
        if (f.oops) bot.classList.add("bonk");
        if (dirEl) dirEl.className = `dir d-${f.dir}`;
      });
      light(lit, iVal, runs.find((x) => x.frames[i] && x.frames[i].think && "check" in x.frames[i]));
      i++;
      timer = setTimeout(tick, (think ? THINK_MS : STEP_MS) / speed());
    };
    timer = setTimeout(tick, 250);
    return () => clearTimeout(timer);
  }

  // After a run, leave each robot where it stopped and the gems it picked up.
  function showEnd(app, runs) {
    const boards = [...app.querySelectorAll(".board")];
    runs.forEach((res, k) => {
      const board = boards[k];
      if (!board) return;
      const last = res.frames[res.frames.length - 1];
      const bot = board.querySelector(".bot");
      bot.style.setProperty("--r", last.r);
      bot.style.setProperty("--c", last.c);
      const d = bot.querySelector(".dir");
      if (d) d.className = `dir d-${last.dir}`;
      res.frames.forEach((f) => f.got.forEach((key) => { const g = board.querySelector(`[data-rc="${key}"] .gem`); if (g) g.classList.add("got"); }));
      if (res.result !== "win") board.classList.add("failed");
    });
  }

  function failText(all, nBoards, unit, text) {
    const res = all.failed;
    const msgs = {
      bump: "💥 Bonk! The robot can't go there. The red block is the step that went wrong.",
      short: "🤔 The robot stopped before the star. Does it need more steps?",
      gems: `💎 So close! The robot is on the star, but ${res.gemsLeft === 1 ? "a gem is" : "some gems are"} still left.`,
      nogem: unit.conds && unit.conds.includes("gem") ? "✋ There's no gem here to pick up! Ask first with an If block." : "✋ There's no gem here to pick up!",
      forever: "♾️ The robot is stuck in a loop that never ends! Does the loop move the robot toward the star?",
      noi: "🔢 Go i steps only works inside a Count loop, where i has a number.",
    };
    let t = msgs[res.result] || "Try again!";
    if (res.result === "short" && res.gemsLeft) t = `🤔 The robot stopped early, and ${res.gemsLeft === 1 ? "1 gem is" : `${res.gemsLeft} gems are`} still left.`;
    if (text) t = t.replace("The red block is", "The red line is");
    if (nBoards > 1) t = `On board ${all.board + 1}: ${t}`;
    return t;
  }

  // Save a finished run in the kid's progress (same shape as the math skills).
  function saveRun(level, ctx, s, win, stars, size, missKey) {
    const rec = ctx.record(recId(level));
    rec.asked++;
    if (win) {
      rec.rounds++;
      if (s.runs === 1) rec.firstTry++;
      if (stars === 3) rec.great++;
      const firstEver = !rec.bestStars;
      rec.bestStars = Math.max(rec.bestStars, stars);
      rec.bestBlocks = rec.bestBlocks ? Math.min(rec.bestBlocks, size) : size;
      rec.history.push({ at: new Date().toISOString(), score: stars, total: 3, blocks: size, runs: s.runs });
      if (rec.history.length > 50) rec.history.shift();
      ctx.save();
      return firstEver;
    }
    rec.missed[missKey] = (rec.missed[missKey] || 0) + 1;
    ctx.save();
    return false;
  }

  function winBox(won) {
    return `<div class="code-win pop">
      <div class="big-stars">${starsHtml(won.stars)}</div>
      <div class="msg">${won.text}</div>
      <div class="row">
        ${won.next ? '<button class="btn primary" data-act="next">Next level →</button>' : ""}
        <button class="btn" data-act="levels">All levels</button>
      </div>
    </div>`;
  }
  function winText(level, stars, firstEver, short) {
    const next = levels[levels.indexOf(level) + 1];
    let text = `🎉 ${pick(cheers)}`;
    if (stars < 3 && short) text += ` ${short}`;
    else if (firstEver && next && next.unit !== level.unit) text += ` You finished ${level.unit.name}! Next: ${next.unit.icon} ${next.unit.name}.`;
    return { stars, text, next };
  }

  function play(level, ctx) {
    ctx.enter();
    if (level.unit.text) return playText(level, ctx);
    if (level.unit.predict) return playPredict(level, ctx);
    return playBlocks(level, ctx);
  }

  // ----- Block programs -----
  function playBlocks(level, ctx) {
    const unit = level.unit;
    const clone = (p) => JSON.parse(JSON.stringify(p));
    const s = {
      prog: clone(level.start || []),
      fn: unit.fn ? clone(level.startFn || []) : null,
      root: "main", // which program new blocks go into when nothing is selected
      sel: null, // { path, branch }: the selected block; for an If/else, branch says which part gets new blocks
      running: false, runs: 0, fails: 0, msg: null, won: null, fast: false,
    };
    const app = ctx.app;
    const nBoards = mapsOf(level).length;
    let stopAnim = () => {};

    const total = () => count(s.prog) + count(s.fn);
    function listAt(path) {
      // The list that holds the block at this path.
      let list = path[0][0] === "f" ? s.fn : s.prog, b = null;
      for (let k = 0; k < path.length; k++) {
        if (k > 0) list = path[k][0] === "e" ? b.else : b.body;
        if (k === path.length - 1) return list;
        b = list[segIdx(path[k])];
        if (!b) return null;
      }
      return list;
    }
    const getBlock = (path) => { const list = listAt(path); return list && list[segIdx(path[path.length - 1])]; };
    const inFn = () => (s.sel ? s.sel.path[0][0] === "f" : s.root === "fn");
    function target() {
      const b = s.sel && getBlock(s.sel.path);
      if (b && isContainer(b)) {
        const els = s.sel.branch === "else";
        return { list: els ? b.else : b.body, prefix: s.sel.path, letter: els ? "e" : "" };
      }
      return s.root === "fn" ? { list: s.fn, prefix: [], letter: "f" } : { list: s.prog, prefix: [], letter: "" };
    }
    function make(op) {
      if (op === "repeat") return { op, n: 2, body: [] };
      if (op === "for") return { op, n: 3, body: [] };
      if (op === "until") return { op, body: [] };
      if (op === "if") return { op, cond: unit.conds[0], body: [] };
      if (op === "ifelse") return { op, cond: unit.conds[0], body: [], else: [] };
      return op;
    }
    const hint = (text) => { s.msg = { type: "hint", text }; draw(); };

    function add(op) {
      if (s.running) return;
      s.won = null;
      const sel = s.sel && getBlock(s.sel.path);
      if (op === "call" && inFn()) return hint("✨ My move can't use itself. Tap My program first, then add ✨.");
      // Replacing one plain block with another doesn't change the count.
      if (sel && !isContainer(sel) && !CONTAINERS.includes(op)) {
        listAt(s.sel.path)[segIdx(s.sel.path[s.sel.path.length - 1])] = op;
        s.sel = null;
        s.msg = null;
        return draw();
      }
      if (level.max && total() + 1 > level.max) {
        const tip = unit.fn ? "Can ✨ My move help?" : unit.blocks.includes("for") ? "Can a 🔢 Count loop do it?" : unit.blocks.includes("until") ? "Can a ♾️ Repeat until do it?" : unit.blocks.includes("repeat") ? "Can a 🔁 Repeat block do it with fewer?" : "";
        s.msg = { type: "hint", text: `Only ${level.max} blocks allowed here. ${tip}` };
        return draw();
      }
      const t = target();
      if (CONTAINERS.includes(op) && t.prefix.length && !unit.nest) return hint("Tap the Repeat block to close it first, then add a new one.");
      t.list.push(make(op));
      if (CONTAINERS.includes(op)) s.sel = { path: t.prefix.concat(t.letter + (t.list.length - 1)), branch: "body" };
      s.msg = null;
      draw();
    }

    function remove() {
      if (s.running) return;
      s.won = null;
      if (s.sel) {
        listAt(s.sel.path).splice(segIdx(s.sel.path[s.sel.path.length - 1]), 1);
        s.sel = null;
      } else (s.root === "fn" ? s.fn : s.prog).pop();
      s.msg = null;
      draw();
    }

    function blockHtml(b, path) {
      const p = path.join("-");
      const selected = s.sel && s.sel.path.join("-") === p;
      const op = opOf(b);
      if (isContainer(b)) {
        const inner = (list, letter, on) => `${list.map((x, i) => blockHtml(x, path.concat(letter + i))).join("")}${on ? '<span class="slot">+</span>' : ""}`;
        let head = "";
        if (op === "repeat") head = `<span>🔁 Repeat</span><button class="times" data-times="${p}">${b.n}×</button>`;
        else if (op === "until") head = "<span>♾️ Repeat until ⭐</span>";
        else if (op === "for") head = `<span>🔢 Count i = 1 to</span><button class="times" data-times="${p}">${b.n}</button>`;
        else head = `<span>❓ If</span><button class="cond-btn" data-cond="${p}">${COND_LABEL[b.cond]}</button>`;
        const kind = op === "if" || op === "ifelse" ? "cond" : "loop";
        const elsePart = op === "ifelse" ? `<div class="else-head ${selected && s.sel.branch === "else" ? "on" : ""}" data-else="${p}">else</div>
          <div class="loop-body">${inner(b.else, "e", selected && s.sel.branch === "else")}</div>` : "";
        return `<div class="blk ${kind} box ${selected ? "sel" : ""}" data-path="${p}">
          <div class="loop-head">${head}</div>
          <div class="loop-body">${inner(b.body, "", selected && s.sel.branch === "body")}</div>${elsePart}
        </div>`;
      }
      const B = BLOCKS[op];
      return `<button class="blk ${B.kind} ${selected ? "sel" : ""}" data-path="${p}"><span class="i">${B.icon}</span><span class="l">${B.label}</span></button>`;
    }

    function hintHtml() {
      const k = Math.min(level.solution.length, s.fails - 1);
      if (unit.tier) {
        const fnPart = level.solutionFn && !level.startFn ? toPython([], level.solutionFn).filter((x) => x.text) : [];
        const lines = fnPart.concat(toPython(level.solution.slice(0, k)));
        return `<div class="feedback hint">💡 Hint: in Python, an answer starts like this${k < level.solution.length ? " …" : ""}${pyHtml(lines, "small")}</div>`;
      }
      // Beginner units: the start of a working answer as block pictures, one more block per failed run.
      const flat = (b) => (opOf(b) === "repeat" ? `🔁 ${b.n}× [ ${b.body.map(flat).join(" ")} ]` : BLOCKS[b].icon);
      const shown = level.solution.slice(0, k).map(flat).join("  ");
      return `<div class="feedback hint">💡 Hint: an answer starts with ${shown}${k < level.solution.length ? " …" : ""}</div>`;
    }

    function draw() {
      const n = total();
      const st = ctx.peek(recId(level));
      const limit = level.max ? `${n} / ${level.max} blocks` : `${n} block${n === 1 ? "" : "s"}`;
      const tray = unit.blocks.map((op) => {
        const B = BLOCKS[op];
        return `<button class="tray-btn ${B.kind}" data-op="${op}"><span class="i">${B.icon}</span><span class="l">${B.label}</span></button>`;
      }).join("");
      const listHtml = (list, letter, empty) => (list.length ? list.map((b, i) => blockHtml(b, [letter + i])).join("") : `<span class="empty">${empty}</span>`);
      const selB = s.sel && getBlock(s.sel.path);
      let tip = "";
      if (selB) {
        const op = opOf(selB);
        if (op === "repeat" || op === "for") tip = "New blocks go inside. Tap the number to change it. Tap the block again when it's done.";
        else if (op === "until") tip = "New blocks go inside. They repeat until the robot is on the star. Tap it again when it's done.";
        else if (op === "if") tip = "New blocks go inside: they only run IF the answer is yes. Tap the question to change it.";
        else if (op === "ifelse") tip = s.sel.branch === "else" ? "New blocks go in the ELSE part: they run when the answer is no." : "New blocks go in the top part (when the answer is yes). Tap else to fill the other part.";
        else tip = "Tap a block below to swap it, or 🗑️ to remove it.";
      }
      const programs = unit.fn
        ? `<div class="prog-area ${s.root === "fn" && !s.sel ? "on" : ""}" data-root="fn"><div class="prog-head"><b>✨ My move</b><span class="count">teach it once</span></div>
            <div class="program fnprog ${s.running ? "running" : ""}">${listHtml(s.fn, "f", "Tap here, then add blocks to teach ✨ My move")}</div></div>
           <div class="prog-area ${s.root === "main" && !s.sel ? "on" : ""}" data-root="main"><div class="prog-head"><b>My program</b><span class="count ${level.max && n >= level.max ? "full" : ""}">${limit}</span></div>
            <div class="program ${s.running ? "running" : ""}">${listHtml(s.prog, "", "Tap here, then add blocks. Use ✨ to run My move.")}</div></div>`
        : `<div class="prog-head"><b>My program</b><span class="var-i"></span><span class="count ${level.max && n >= level.max ? "full" : ""}">${limit}</span></div>
           <div class="program ${s.running ? "running" : ""}">${listHtml(s.prog, "", "Tap the blocks below to build your program")}</div>`;
      const py = unit.py ? `<details class="py-box" ${s.pyOpen === false ? "" : "open"}><summary>🐍 Your program in Python</summary>${pyHtml(toPython(s.prog, s.fn))}</details>` : "";
      app.innerHTML = `${ctx.topbar(`<span class="pill">${unit.icon} ${level.num} / ${unit.levels.length}</span>`)}
        <div class="code-play">
          <div class="goal">${goalText(level)} <button class="speak" aria-label="Read aloud">🔊</button>${st && st.bestStars ? ` <span class="stars">${starsHtml(st.bestStars)}</span>` : ""}</div>
          ${boardsHtml(level)}
          ${s.msg ? `<div class="feedback ${s.msg.type} pop">${s.msg.text}</div>` : ""}${s.won ? winBox(s.won) : ""}
          ${programs}
          ${tip ? `<div class="tip">${tip}</div>` : ""}
          ${s.fails >= 2 && !s.won ? hintHtml() : ""}
          <div class="tray">${tray}</div>
          <div class="row actions">
            <button class="btn run" data-act="run" ${s.running || !s.prog.length ? "disabled" : ""}>▶ Run</button>
            ${s.running ? `<button class="btn" data-act="fast">${s.fast ? "🐢 Slower" : "⏩ Faster"}</button>` : ""}
            <button class="btn" data-act="del" ${s.running || !total() ? "disabled" : ""}>🗑️</button>
            <button class="btn" data-act="clear" ${s.running || !total() ? "disabled" : ""}>Start over</button>
          </div>
          ${py}
        </div>`;
      bind();
    }

    function bind() {
      const act = (a, fn) => { const x = app.querySelector(`[data-act="${a}"]`); if (x) x.onclick = fn; };
      app.querySelector('[data-act="back"]').onclick = () => { stopAnim(); ctx.leave(); };
      app.querySelector(".goal .speak").onclick = () => say(goalText(level));
      const pyBox = app.querySelector(".py-box");
      if (pyBox) pyBox.ontoggle = () => { s.pyOpen = pyBox.open; };
      app.querySelectorAll(".tray-btn").forEach((b) => (b.onclick = () => add(b.dataset.op)));
      app.querySelectorAll(".prog-area").forEach((a) => (a.onclick = () => {
        if (s.running) return;
        s.root = a.dataset.root;
        s.sel = null;
        draw();
      }));
      app.querySelectorAll(".program .blk").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const p = b.dataset.path.split("-");
        const same = s.sel && s.sel.path.join("-") === b.dataset.path && s.sel.branch !== "else";
        s.sel = same ? null : { path: p, branch: "body" };
        if (!same) s.root = p[0][0] === "f" ? "fn" : "main";
        draw();
      }));
      app.querySelectorAll(".else-head").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const same = s.sel && s.sel.path.join("-") === b.dataset.else && s.sel.branch === "else";
        s.sel = same ? null : { path: b.dataset.else.split("-"), branch: "else" };
        draw();
      }));
      app.querySelectorAll(".times").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const p = b.dataset.times.split("-");
        const blk = getBlock(p);
        blk.n = blk.n >= 9 ? (blk.op === "for" ? 1 : 2) : blk.n + 1;
        s.sel = { path: p, branch: "body" };
        s.won = null;
        draw();
      }));
      app.querySelectorAll(".cond-btn").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const p = b.dataset.cond.split("-");
        const blk = getBlock(p);
        const cs = unit.conds;
        blk.cond = cs[(cs.indexOf(blk.cond) + 1) % cs.length];
        s.sel = { path: p, branch: "body" };
        s.won = null;
        draw();
      }));
      act("run", run);
      act("fast", () => { s.fast = !s.fast; app.querySelector('[data-act="fast"]').textContent = s.fast ? "🐢 Slower" : "⏩ Faster"; });
      act("del", remove);
      act("clear", () => {
        s.prog = clone(level.start && !s.runs ? level.start : []);
        if (unit.fn) s.fn = clone(level.startFn || []);
        s.sel = null; s.msg = null; s.won = null; s.root = "main";
        draw();
      });
      act("next", () => play(levels[levels.indexOf(level) + 1], ctx));
      act("levels", () => ctx.leave());
    }

    function light(path, iVal, checkRun) {
      app.querySelectorAll(".now, .yes, .no").forEach((x) => x.classList.remove("now", "yes", "no"));
      const vi = app.querySelector(".var-i");
      if (vi) vi.textContent = iVal !== undefined && iVal !== null ? `i = ${iVal}` : "";
      if (!path) return;
      const key = path.join("-");
      const el = app.querySelector(`.program [data-path="${key}"]`);
      if (el) {
        el.classList.add("now");
        if (checkRun) { const f = checkRun.frames.find((x) => x.path && x.path.join("-") === key && "check" in x); if (f) el.classList.add(f.check ? "yes" : "no"); }
      }
      app.querySelectorAll(`.py .ln[data-lpath="${key}"]`).forEach((x) => x.classList.add("now"));
    }

    function run() {
      if (s.running || !s.prog.length) return;
      s.sel = null; s.msg = null; s.won = null;
      s.running = true;
      draw();
      const all = runAll(level, s.prog, s.fn || []);
      stopAnim = animate(app, all.runs, light, () => finish(all), () => (s.fast ? 3 : 1));
    }

    function finish(all) {
      s.running = false;
      s.runs++;
      if (all.result === "win") {
        const size = total();
        const stars = starsFor(level, size);
        const firstEver = saveRun(level, ctx, s, true, stars, size);
        s.won = winText(level, stars, firstEver, `Can you do it with ${level.par} block${level.par === 1 ? "" : "s"}? Try again for 3 stars.`);
        draw();
        return showEnd(app, all.runs);
      }
      s.fails++;
      saveRun(level, ctx, s, false, 0, 0, all.result);
      s.msg = { type: all.result === "bump" || all.result === "nogem" ? "bad" : "hint", text: failText(all, nBoards, unit) };
      draw();
      showEnd(app, all.runs);
      if (all.failed.path && ["bump", "nogem", "forever", "noi"].includes(all.result)) {
        const el = app.querySelector(`.program [data-path="${all.failed.path.join("-")}"]`);
        if (el) el.classList.add("oops");
      }
      app.querySelectorAll(".board").forEach((b) => (b.onclick = () => draw())); // tap a board to put the robots back
    }

    draw();
  }

  // ----- Read the code: predict where the robot stops -----
  function playPredict(level, ctx) {
    const s = { guess: null, runs: 0, won: null, msg: null, running: false, seen: false };
    const app = ctx.app;
    const code = toPython(level.solution, level.solutionFn);
    let stopAnim = () => {};

    function draw() {
      const st = ctx.peek(recId(level));
      app.innerHTML = `${ctx.topbar(`<span class="pill">${level.unit.icon} ${level.num} / ${level.unit.levels.length}</span>`)}
        <div class="code-play">
          <div class="goal">${goalText(level)} <button class="speak" aria-label="Read aloud">🔊</button>${st && st.bestStars ? ` <span class="stars">${starsHtml(st.bestStars)}</span>` : ""}</div>
          ${boardsHtml(level, { tap: true })}
          ${s.msg ? `<div class="feedback ${s.msg.type} pop">${s.msg.text}</div>` : ""}${s.won ? winBox(s.won) : ""}
          <div class="prog-head"><b>🐍 The code</b><span class="var-i"></span></div>
          ${pyHtml(code, "big")}
          <div class="tip">forward() = one step ahead${code.some((x) => x.text.includes("forward(i)")) ? " · forward(i) = i steps" : ""} · turn_left() / turn_right() = spin in place, no step</div>
          <div class="row actions">
            <button class="btn run" data-act="run" ${s.running || !s.guess ? "disabled" : ""}>▶ Check my guess</button>
            ${s.running ? `<button class="btn" data-act="fast">⏩ Faster</button>` : ""}
          </div>
        </div>`;
      if (s.guess) { const g = app.querySelector(`.board [data-rc="${s.guess.r},${s.guess.c}"]`); if (g) g.classList.add("guess"); }
      app.querySelector('[data-act="back"]').onclick = () => { stopAnim(); ctx.leave(); };
      app.querySelector(".goal .speak").onclick = () => say(goalText(level));
      app.querySelectorAll(".cell.tap").forEach((c) => (c.onclick = () => {
        if (s.running) return;
        const [r, cc] = c.dataset.rc.split(",").map(Number);
        s.guess = { r, c: cc };
        s.msg = null;
        s.won = null;
        draw();
      }));
      const act = (a, fn) => { const x = app.querySelector(`[data-act="${a}"]`); if (x) x.onclick = fn; };
      act("run", run);
      act("fast", () => { s.fast = true; });
      act("next", () => play(levels[levels.indexOf(level) + 1], ctx));
      act("levels", () => ctx.leave());
    }

    function light(path, iVal) {
      app.querySelectorAll(".py .ln.now").forEach((x) => x.classList.remove("now"));
      const vi = app.querySelector(".var-i");
      if (vi) vi.textContent = iVal !== undefined && iVal !== null ? `i = ${iVal}` : "";
      if (path) app.querySelectorAll(`.py .ln[data-lpath="${path.join("-")}"]`).forEach((x) => x.classList.add("now"));
    }

    function run() {
      if (!s.guess || s.running) return;
      s.running = true;
      s.msg = null;
      draw();
      const res = simulate(level, level.solution, level.solutionFn || []);
      stopAnim = animate(app, [res], light, () => {
        s.running = false;
        s.runs++;
        const right = res.end.r === s.guess.r && res.end.c === s.guess.c;
        if (right) {
          const stars = s.seen ? 1 : s.runs === 1 ? 3 : 2;
          const firstEver = saveRun(level, ctx, s, true, stars, 0);
          s.won = winText(level, stars, firstEver, s.seen ? "Next time, try to work it out by reading before you run it." : "");
          if (stars === 3) s.won.text = `🎉 ${pick(["You read it like a real coder!", "Your brain ran the code!", "Perfect prediction!"])}`;
        } else {
          saveRun(level, ctx, s, false, 0, 0, "guess");
          s.seen = true;
          s.msg = { type: "hint", text: "🤔 Not there! Watch where the robot stopped, then read the code again line by line. Tap the right square and check again." };
        }
        draw();
        const g = app.querySelector(`.board [data-rc="${res.end.r},${res.end.c}"]`);
        if (g && !right) g.classList.add("ended");
        showEnd(app, [res]);
      }, () => (s.fast ? 3 : 1));
    }

    draw();
  }

  // ----- Typed Python -----
  function keysFor(level) {
    const ops = new Set(), cs = new Set();
    const walk = (list) => (list || []).forEach((b) => { ops.add(opOf(b)); if (b.cond) cs.add(b.cond); if (isContainer(b)) { walk(b.body); walk(b.else); } });
    walk(level.solution); walk(level.solutionFn);
    const keys = ["forward()", "turn_left()", "turn_right()"];
    if (ops.has("grab") || mapsOf(level).some((mp) => mp.join("").includes("g"))) keys.push("pick_up()");
    if (ops.has("repeat")) keys.push("for step in range(3):");
    if (ops.has("until")) keys.push("while not at_star():");
    cs.forEach((c) => keys.push(`if ${PY_COND[c]}:`));
    if (ops.has("ifelse")) keys.push("else:");
    if (ops.has("for")) keys.push("for i in range(1, 4):", "forward(i)");
    if (level.solutionFn) keys.push("def my_move():", "my_move()");
    return keys;
  }

  function playText(level, ctx) {
    const unit = level.unit;
    const s = { text: level.startText || "", caret: null, runs: 0, fails: 0, msg: null, won: null, running: false, errLine: 0, fast: false };
    const app = ctx.app;
    let stopAnim = () => {};
    const keys = keysFor(level);

    function draw() {
      const st = ctx.peek(recId(level));
      app.innerHTML = `${ctx.topbar(`<span class="pill">${unit.icon} ${level.num} / ${unit.levels.length}</span>`)}
        <div class="code-play">
          <div class="goal">${goalText(level)} <button class="speak" aria-label="Read aloud">🔊</button>${st && st.bestStars ? ` <span class="stars">${starsHtml(st.bestStars)}</span>` : ""}</div>
          ${boardsHtml(level)}
          ${s.msg ? `<div class="feedback ${s.msg.type} pop">${s.msg.text}</div>` : ""}${s.won ? winBox(s.won) : ""}
          <div class="prog-head"><b>🐍 My Python code</b><span class="var-i"></span><span class="count lines-count"></span></div>
          <div class="code-editor">
            <div class="gutter"></div>
            <div class="code-area"><div class="hl"></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" ${s.running ? "readonly" : ""}></textarea></div>
          </div>
          ${s.fails >= 2 && !s.won ? hintHtml() : ""}
          <div class="keys">${keys.map((k) => `<button class="key" data-key="${esc(k)}">${esc(k)}</button>`).join("")}</div>
          <div class="keys edit-keys">
            <button class="key ed" data-ed="in">⇥ Push in</button><button class="key ed" data-ed="out">⇤ Pull out</button>
            <button class="key ed" data-ed="nl">↵ New line</button><button class="key ed" data-ed="del">⌫ Delete line</button>
          </div>
          <div class="row actions">
            <button class="btn run" data-act="run" ${s.running ? "disabled" : ""}>▶ Run</button>
            ${s.running ? `<button class="btn" data-act="fast">⏩ Faster</button>` : ""}
            ${level.startText ? `<button class="btn" data-act="reset" ${s.running ? "disabled" : ""}>Start over</button>` : `<button class="btn" data-act="reset" ${s.running ? "disabled" : ""}>Clear</button>`}
          </div>
        </div>`;
      const ta = app.querySelector("textarea");
      ta.value = s.text;
      sync();
      ta.oninput = () => { s.text = ta.value; s.errLine = 0; s.lastEdit = "type"; sync(); };
      const keep = () => { s.caret = [ta.selectionStart, ta.selectionEnd]; };
      ["keyup", "click", "select", "blur"].forEach((ev) => ta.addEventListener(ev, keep));
      app.querySelector('[data-act="back"]').onclick = () => { stopAnim(); ctx.leave(); };
      app.querySelector(".goal .speak").onclick = () => say(goalText(level));
      app.querySelectorAll(".key[data-key]").forEach((b) => (b.onclick = () => insert(b.dataset.key)));
      app.querySelectorAll(".key[data-ed]").forEach((b) => (b.onclick = () => edit(b.dataset.ed)));
      const act = (a, fn) => { const x = app.querySelector(`[data-act="${a}"]`); if (x) x.onclick = fn; };
      act("run", run);
      act("fast", () => { s.fast = true; });
      act("reset", () => { s.text = level.startText || ""; s.caret = null; s.msg = null; s.won = null; s.errLine = 0; draw(); });
      act("next", () => play(levels[levels.indexOf(level) + 1], ctx));
      act("levels", () => ctx.leave());
    }

    // Keep the line numbers, the box height and the line count in step with the text.
    function sync() {
      const ta = app.querySelector("textarea");
      const n = Math.max(6, s.text.split("\n").length + 1);
      ta.rows = n;
      app.querySelector(".gutter").innerHTML = Array.from({ length: n }, (_, k) => `<div class="${k + 1 === s.errLine ? "err" : ""}">${k + 1}</div>`).join("");
      const used = s.text.split("\n").filter((x) => x.replace(/#.*$/, "").trim()).length;
      const lc = app.querySelector(".lines-count");
      lc.textContent = level.maxLines ? `${used} / ${level.maxLines} lines` : `${used} line${used === 1 ? "" : "s"}`;
      lc.classList.toggle("full", !!level.maxLines && used > level.maxLines);
      markLine(s.errLine, "err");
    }
    function markLine(line, cls) {
      const hl = app.querySelector(".hl");
      if (!hl) return;
      hl.className = `hl ${line ? cls : ""}`;
      hl.style.setProperty("--line", Math.max(0, line - 1));
    }

    // Text tools. They work on the line where the cursor was last.
    function lineInfo() {
      const text = s.text;
      const pos = s.caret ? s.caret[0] : text.length;
      const start = text.lastIndexOf("\n", pos - 1) + 1;
      let end = text.indexOf("\n", pos);
      if (end < 0) end = text.length;
      const line = text.slice(start, end);
      const prevEnd = start - 1, prevStart = text.lastIndexOf("\n", prevEnd - 1) + 1;
      const prev = start > 0 ? text.slice(prevStart, prevEnd) : "";
      return { start, end, line, indent: line.match(/^ */)[0].length, prev };
    }
    const indentAfter = (line) => line.match(/^ */)[0].length + (line.trim().endsWith(":") ? 4 : 0);
    function setText(text, caret) {
      s.text = text;
      s.caret = [caret, caret];
      s.errLine = 0;
      const ta = app.querySelector("textarea");
      ta.value = text;
      ta.setSelectionRange(caret, caret);
      sync();
    }
    function insert(snippet) {
      if (s.running) return;
      const L = lineInfo();
      let text = s.text, at, add;
      if (!L.line.trim()) {
        // Fill the empty line where the cursor is, lined up under the line above.
        // A line that was just pulled all the way out stays at the left edge.
        const ind = L.line.length ? L.indent : L.prev && s.lastEdit !== "out" ? indentAfter(L.prev) : 0;
        add = " ".repeat(ind) + snippet;
        text = text.slice(0, L.start) + add + text.slice(L.end);
        at = L.start + add.length;
      } else {
        add = "\n" + " ".repeat(indentAfter(L.line)) + snippet;
        text = text.slice(0, L.end) + add + text.slice(L.end);
        at = L.end + add.length;
      }
      if (snippet.endsWith(":")) {
        const more = "\n" + " ".repeat(indentAfter(text.slice(text.lastIndexOf("\n", at - 1) + 1, at)));
        text = text.slice(0, at) + more + text.slice(at);
        at += more.length;
      }
      s.lastEdit = "key";
      setText(text, at);
    }
    function edit(kind) {
      if (s.running) return;
      s.lastEdit = kind;
      const L = lineInfo();
      const t = s.text;
      if (kind === "in") setText(t.slice(0, L.start) + "    " + t.slice(L.start), L.end + 4);
      else if (kind === "out") { const k = Math.min(4, L.indent); setText(t.slice(0, L.start) + t.slice(L.start + k), L.end - k); }
      else if (kind === "nl") { const add = "\n" + " ".repeat(indentAfter(L.line)); setText(t.slice(0, L.end) + add + t.slice(L.end), L.end + add.length); }
      else if (kind === "del") {
        const cut = t.slice(0, L.start) + t.slice(Math.min(t.length, L.end + 1));
        setText(L.start === 0 && L.end >= t.length ? "" : cut, Math.min(L.start, cut.length));
      }
    }

    function hintHtml() {
      const all = toPython(level.solution, level.solutionFn);
      const k = Math.min(all.length, s.fails);
      return `<div class="feedback hint">💡 Hint: an answer starts like this${k < all.length ? " …" : ""}${pyHtml(all.slice(0, k), "small")}</div>`;
    }

    function run() {
      if (s.running) return;
      s.msg = null; s.won = null;
      const parsed = parsePython(s.text);
      if (parsed.error) {
        s.fails++;
        s.runs++;
        saveRun(level, ctx, s, false, 0, 0, "syntax");
        s.errLine = parsed.line;
        s.msg = { type: "bad", text: `${parsed.line ? `Line ${parsed.line}: ` : ""}${esc(parsed.error)}` };
        return draw();
      }
      s.running = true;
      draw();
      const all = runAll(level, parsed.prog, parsed.fn || []);
      stopAnim = animate(app, all.runs, (path, iVal) => {
        const vi = app.querySelector(".var-i");
        if (vi) vi.textContent = iVal !== undefined && iVal !== null ? `i = ${iVal}` : "";
        markLine(path ? parsed.lineOf[path.join("-")] || 0 : 0, "now");
      }, () => finish(all, parsed), () => (s.fast ? 3 : 1));
    }

    function finish(all, parsed) {
      s.running = false;
      s.runs++;
      const used = s.text.split("\n").filter((x) => x.replace(/#.*$/, "").trim()).length;
      if (all.result === "win" && level.maxLines && used > level.maxLines) {
        s.fails++;
        saveRun(level, ctx, s, false, 0, 0, "long");
        s.msg = { type: "hint", text: `🤖 It works! But this level needs ${level.maxLines} lines or fewer. Can a loop${level.solutionFn ? " or a function" : ""} make it shorter?` };
      } else if (all.result === "win") {
        const stars = used <= level.parLines ? 3 : used <= level.parLines + 2 ? 2 : 1;
        const firstEver = saveRun(level, ctx, s, true, stars, used);
        s.won = winText(level, stars, firstEver, `Can you do it in ${level.parLines} lines? Try again for 3 stars.`);
      } else {
        s.fails++;
        saveRun(level, ctx, s, false, 0, 0, all.result);
        s.msg = { type: all.result === "bump" || all.result === "nogem" ? "bad" : "hint", text: failText(all, mapsOf(level).length, unit, true) };
        if (all.failed.path) s.errLine = parsed.lineOf[all.failed.path.join("-")] || 0;
      }
      draw();
      showEnd(app, all.runs);
    }

    draw();
  }

  api.hub = hub;
  api.play = play;
})(typeof window !== "undefined" ? window : globalThis);
