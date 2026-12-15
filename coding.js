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
  ];
  function rep(n, body) { return { op: "repeat", n, body }; }

  // Give every level an id ("arrows-1"), a par (blocks in the model answer) and its unit.
  const levels = [];
  units.forEach((u) => u.levels.forEach((l, i) => {
    l.id = `${u.id}-${i + 1}`;
    l.num = i + 1;
    l.unit = u;
    l.par = count(l.solution);
    levels.push(l);
  }));

  const MOVES = { up: [-1, 0], right: [0, 1], down: [1, 0], left: [0, -1] };
  const TURN_ORDER = ["up", "right", "down", "left"];
  const FACING = { R: "right", ">": "right", "<": "left", "^": "up", v: "down" };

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

  // Number of blocks in a program; a Repeat counts as one block plus the blocks inside it.
  function count(prog) {
    return prog.reduce((n, b) => n + 1 + (typeof b === "object" && b.op === "repeat" ? count(b.body) : 0), 0);
  }
  const opOf = (b) => (typeof b === "string" ? b : b.op);

  // Turn a program into single steps; each step remembers the path of its block, e.g. [2, 0].
  function flatten(prog, path = [], out = []) {
    prog.forEach((b, i) => {
      const p = path.concat(i);
      if (opOf(b) === "repeat") {
        for (let k = 0; k < b.n && out.length < 1000; k++) flatten(b.body, p, out);
      } else out.push({ op: opOf(b), path: p });
    });
    return out;
  }

  // Run a program. Returns every frame (for the animation) and how it ended:
  // win | bump (hit a tree or the edge) | gems (on the star but gems left) | short (stopped early)
  function simulate(level, prog) {
    const m = parse(level.map);
    const trees = new Set(m.trees), gemsLeft = new Set(m.gems);
    let { r, c, dir } = m.start;
    const frames = [{ r, c, dir, got: [] }];
    const steps = flatten(prog);
    let lastPath = null;
    for (const s of steps) {
      lastPath = s.path;
      if (s.op === "turnLeft" || s.op === "turnRight") {
        dir = TURN_ORDER[(TURN_ORDER.indexOf(dir) + (s.op === "turnLeft" ? 3 : 1)) % 4];
        frames.push({ r, c, dir, path: s.path, got: [] });
        continue;
      }
      const d = MOVES[s.op === "fwd" ? dir : s.op];
      const nr = r + d[0], nc = c + d[1];
      if (nr < 0 || nc < 0 || nr >= m.rows || nc >= m.cols || trees.has(`${nr},${nc}`) || (level.map[nr][nc] || "#") === "#") {
        frames.push({ r, c, dir, path: s.path, got: [], bump: { r: nr, c: nc } });
        return { frames, result: "bump", path: s.path };
      }
      r = nr; c = nc;
      if (s.op !== "fwd") dir = s.op;
      const key = `${r},${c}`, got = [];
      if (gemsLeft.delete(key)) got.push(key);
      frames.push({ r, c, dir, path: s.path, got });
      if (r === m.goal.r && c === m.goal.c && gemsLeft.size === 0) return { frames, result: "win", path: s.path };
    }
    const onGoal = r === m.goal.r && c === m.goal.c;
    return { frames, result: onGoal ? "gems" : "short", path: lastPath, gemsLeft: gemsLeft.size };
  }

  const starsFor = (level, blocks) => (blocks <= level.par ? 3 : blocks <= level.par + 2 ? 2 : 1);

  const api = { units, levels, parse, simulate, count, flatten, starsFor };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.CodingQuest = api;

  // ---------------- Browser UI ----------------
  const BLOCKS = {
    up: { icon: "⬆️", label: "Up", kind: "move" },
    down: { icon: "⬇️", label: "Down", kind: "move" },
    left: { icon: "⬅️", label: "Left", kind: "move" },
    right: { icon: "➡️", label: "Right", kind: "move" },
    fwd: { icon: "🚶", label: "Go", kind: "move" },
    turnLeft: { icon: "↺", label: "Turn left", kind: "turn" },
    turnRight: { icon: "↻", label: "Turn right", kind: "turn" },
    repeat: { icon: "🔁", label: "Repeat", kind: "loop" },
  };
  const STEP_MS = 480;
  const recId = (level) => `code-${level.id}`;
  const starsHtml = (n) => [0, 1, 2].map((i) => (i < n ? "★" : '<span class="off">★</span>')).join("");
  const cheers = ["You did it!", "Great coding!", "Bug-free!", "Robot genius!", "Awesome program!"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function say(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ""));
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech on this device */ }
  }

  function goalText(level) {
    const m = parse(level.map);
    let t = m.gems.length ? "Get all the gems 💎, then go to the star ⭐." : "Get the robot to the star ⭐.";
    if (level.start) t = "This program has a bug 🐞. Run it, find the mistake and fix it.";
    if (level.max) t += ` Use ${level.max} blocks or fewer.`;
    return t;
  }

  // ----- Level list (shown under the "Coding" tab) -----
  function hub(el, ctx) {
    const next = levels.find((l) => !(ctx.peek(recId(l)) || {}).bestStars);
    const html = units.map((u) => {
      const done = u.levels.filter((l) => (ctx.peek(recId(l)) || {}).bestStars).length;
      const tiles = u.levels.map((l) => {
        const st = ctx.peek(recId(l));
        const isNext = next === l;
        return `<button class="code-level ${isNext ? "is-next" : ""} ${st && st.bestStars ? "solved" : ""}" data-lid="${l.id}">
          ${isNext ? '<span class="badge next">👉 Next</span>' : ""}
          <span class="num">${l.num}</span>
          <span class="stars">${starsHtml(st ? st.bestStars : 0)}</span>
        </button>`;
      }).join("");
      return `<section class="code-unit">
        <h2><span>${u.icon}</span> ${u.name} <small>${done} / ${u.levels.length}</small></h2>
        <p class="lesson">${u.lesson} <button class="speak" data-say="${u.lesson}" aria-label="Read aloud">🔊</button></p>
        <div class="code-levels">${tiles}</div>
      </section>`;
    }).join("");
    el.innerHTML = `<div class="code-hub">${html}</div>`;
    el.querySelectorAll(".speak").forEach((b) => (b.onclick = () => say(b.dataset.say)));
    el.querySelectorAll(".code-level").forEach((b) => (b.onclick = () => play(levels.find((l) => l.id === b.dataset.lid), ctx)));
  }

  // ----- Playing one level -----
  function play(level, ctx) {
    ctx.enter();
    const unit = level.unit;
    const clone = (p) => JSON.parse(JSON.stringify(p));
    const s = {
      prog: clone(level.start || []),
      sel: null, // path of the selected block
      running: false,
      runs: 0, // runs during this visit
      fails: 0,
      msg: null,
      won: null,
    };
    const m = parse(level.map);
    const app = ctx.app;

    function container(path) {
      // The block list that new blocks go into: the selected Repeat's body, or the main program.
      const b = path && getBlock(path);
      return b && opOf(b) === "repeat" ? b.body : s.prog;
    }
    function getBlock(path) {
      let list = s.prog, b = null;
      for (const i of path) { b = list[i]; if (!b) return null; list = b.body || []; }
      return b;
    }
    function parentList(path) {
      let list = s.prog;
      for (const i of path.slice(0, -1)) list = list[i].body;
      return list;
    }

    function add(op) {
      if (s.running) return;
      s.won = null;
      const sel = s.sel && getBlock(s.sel);
      const block = op === "repeat" ? { op: "repeat", n: 2, body: [] } : op;
      // Replacing one block with another doesn't change the count.
      if (sel && opOf(sel) !== "repeat" && op !== "repeat") {
        parentList(s.sel)[s.sel[s.sel.length - 1]] = op;
        s.sel = null;
        s.msg = null;
        return draw();
      }
      if (level.max && count(s.prog) + 1 > level.max) {
        s.msg = { type: "hint", text: `Only ${level.max} blocks allowed here. Try a 🔁 Repeat block!`, shake: true };
        if (unit.blocks.includes("repeat")) s.msg.text = `Only ${level.max} blocks allowed here. Can a 🔁 Repeat block do it with fewer?`;
        return draw();
      }
      const into = sel && opOf(sel) === "repeat" ? s.sel : [];
      if (op === "repeat" && into.length && !unit.nest) {
        s.msg = { type: "hint", text: "Tap the Repeat block to close it first, then add a new one." };
        return draw();
      }
      const list = container(s.sel);
      list.push(block);
      if (op === "repeat") s.sel = into.concat(list.length - 1);
      s.msg = null;
      draw();
    }

    function remove() {
      if (s.running) return;
      s.won = null;
      if (s.sel) {
        parentList(s.sel).splice(s.sel[s.sel.length - 1], 1);
        s.sel = null;
      } else s.prog.pop();
      s.msg = null;
      draw();
    }

    function blockHtml(b, path) {
      const p = path.join("-");
      const selected = s.sel && s.sel.join("-") === p;
      if (opOf(b) === "repeat") {
        const inner = b.body.map((x, i) => blockHtml(x, path.concat(i))).join("");
        return `<div class="blk loop ${selected ? "sel" : ""}" data-path="${p}">
          <div class="loop-head"><span>🔁 Repeat</span><button class="times" data-times="${p}">${b.n}×</button></div>
          <div class="loop-body">${inner}${selected ? '<span class="slot">+</span>' : ""}</div>
        </div>`;
      }
      const B = BLOCKS[b];
      return `<button class="blk ${B.kind} ${selected ? "sel" : ""}" data-path="${p}"><span class="i">${B.icon}</span><span class="l">${B.label}</span></button>`;
    }

    function boardHtml() {
      const cells = [];
      for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
        const ch = level.map[r][c] || "#";
        const icon = ch === "#" ? "🌳" : ch === "G" ? "⭐" : ch === "g" ? '<span class="gem">💎</span>' : "";
        cells.push(`<div class="cell ${ch === "#" ? "tree" : ""}" data-rc="${r},${c}">${icon}</div>`);
      }
      const turning = unit.blocks.includes("fwd");
      return `<div class="board" style="--cols:${m.cols};--rows:${m.rows}">
        ${cells.join("")}
        <div class="bot" style="--r:${m.start.r};--c:${m.start.c}"><span class="face">🤖</span>${turning ? `<span class="dir d-${m.start.dir}">▲</span>` : ""}</div>
      </div>`;
    }

    function draw() {
      const n = count(s.prog);
      const st = ctx.peek(recId(level));
      const limit = level.max ? `${n} / ${level.max} blocks` : `${n} block${n === 1 ? "" : "s"}`;
      const tray = unit.blocks.map((op) => {
        const B = BLOCKS[op];
        return `<button class="tray-btn ${B.kind}" data-op="${op}"><span class="i">${B.icon}</span><span class="l">${B.label}</span></button>`;
      }).join("");
      const prog = s.prog.length ? s.prog.map((b, i) => blockHtml(b, [i])).join("") : '<span class="empty">Tap the blocks below to build your program</span>';
      const tip = s.sel ? (opOf(getBlock(s.sel)) === "repeat" ? "New blocks go inside this Repeat. Tap the number to change how many times. Tap the Repeat again when it's done." : "Tap a block below to swap it, or 🗑️ to remove it.") : "";
      const hint = s.fails >= 2 && !s.won ? hintHtml() : "";
      const msg = s.msg ? `<div class="feedback ${s.msg.type} pop">${s.msg.text}</div>` : "";
      const win = s.won ? `<div class="code-win pop">
          <div class="big-stars">${starsHtml(s.won.stars)}</div>
          <div class="msg">${s.won.text}</div>
          <div class="row">
            ${s.won.next ? '<button class="btn primary" data-act="next">Next level →</button>' : ""}
            <button class="btn" data-act="levels">All levels</button>
          </div>
        </div>` : "";
      app.innerHTML = `${ctx.topbar(`<span class="pill">${unit.icon} ${level.num} / ${unit.levels.length}</span>`)}
        <div class="code-play">
          <div class="goal">${goalText(level)} <button class="speak" aria-label="Read aloud">🔊</button>${st && st.bestStars ? ` <span class="stars">${starsHtml(st.bestStars)}</span>` : ""}</div>
          ${boardHtml()}
          ${msg}${win}
          <div class="prog-head"><b>My program</b><span class="count ${level.max && n >= level.max ? "full" : ""}">${limit}</span></div>
          <div class="program ${s.running ? "running" : ""}">${prog}</div>
          ${tip ? `<div class="tip">${tip}</div>` : ""}
          ${hint}
          <div class="tray">${tray}</div>
          <div class="row actions">
            <button class="btn run" data-act="run" ${s.running || !s.prog.length ? "disabled" : ""}>▶ Run</button>
            <button class="btn" data-act="del" ${s.running || !s.prog.length ? "disabled" : ""}>🗑️</button>
            <button class="btn" data-act="clear" ${s.running || !s.prog.length ? "disabled" : ""}>Start over</button>
          </div>
        </div>`;
      bind();
    }

    function hintHtml() {
      // Show the start of a working answer, one more block for each extra failed run.
      const k = Math.min(level.solution.length, s.fails - 1);
      const flat = (b) => (opOf(b) === "repeat" ? `🔁 ${b.n}× [ ${b.body.map(flat).join(" ")} ]` : BLOCKS[b].icon);
      const shown = level.solution.slice(0, k).map(flat).join("  ");
      return `<div class="feedback hint">💡 Hint: an answer starts with ${shown}${k < level.solution.length ? " …" : ""}</div>`;
    }

    function bind() {
      app.querySelector('[data-act="back"]').onclick = () => { stop(); ctx.leave(); };
      app.querySelector(".goal .speak").onclick = () => say(goalText(level));
      app.querySelectorAll(".tray-btn").forEach((b) => (b.onclick = () => add(b.dataset.op)));
      app.querySelectorAll(".program .blk").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const p = b.dataset.path.split("-").map(Number);
        s.sel = s.sel && s.sel.join("-") === b.dataset.path ? null : p;
        draw();
      }));
      app.querySelectorAll(".times").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        if (s.running) return;
        const p = b.dataset.times.split("-").map(Number);
        const blk = getBlock(p);
        blk.n = blk.n >= 9 ? 2 : blk.n + 1;
        s.sel = p;
        s.won = null;
        draw();
      }));
      const act = (a, fn) => { const x = app.querySelector(`[data-act="${a}"]`); if (x) x.onclick = fn; };
      act("run", run);
      act("del", remove);
      act("clear", () => { s.prog = clone(level.start && !s.runs ? level.start : []); s.sel = null; s.msg = null; s.won = null; draw(); });
      act("next", () => play(levels[levels.indexOf(level) + 1], ctx));
      act("levels", () => ctx.leave());
    }

    let timer = null;
    function stop() { clearTimeout(timer); s.running = false; }

    function run() {
      if (s.running || !s.prog.length) return;
      s.sel = null;
      s.msg = null;
      s.won = null;
      s.running = true;
      draw();
      const res = simulate(level, s.prog);
      const bot = app.querySelector(".bot"), dirEl = bot.querySelector(".dir");
      let i = 1;
      const tick = () => {
        app.querySelectorAll(".blk.now").forEach((x) => x.classList.remove("now"));
        if (i >= res.frames.length) return finish(res);
        const f = res.frames[i++];
        const el = f.path && app.querySelector(`.program [data-path="${f.path.join("-")}"]`);
        if (el) el.classList.add("now");
        if (f.bump) {
          bot.classList.add("bonk");
        } else {
          bot.style.setProperty("--r", f.r);
          bot.style.setProperty("--c", f.c);
          f.got.forEach((k) => { const g = app.querySelector(`[data-rc="${k}"] .gem`); if (g) g.classList.add("got"); });
        }
        if (dirEl) dirEl.className = `dir d-${f.dir}`;
        timer = setTimeout(tick, STEP_MS);
      };
      timer = setTimeout(tick, 250);
    }

    function finish(res) {
      s.running = false;
      s.runs++;
      const rec = ctx.record(recId(level));
      rec.asked++;
      if (res.result === "win") {
        const blocks = count(s.prog);
        const stars = starsFor(level, blocks);
        const firstEver = !rec.bestStars;
        rec.rounds++;
        if (s.runs === 1) rec.firstTry++;
        if (stars === 3) rec.great++;
        rec.bestStars = Math.max(rec.bestStars, stars);
        rec.bestBlocks = rec.bestBlocks ? Math.min(rec.bestBlocks, blocks) : blocks;
        rec.history.push({ at: new Date().toISOString(), score: stars, total: 3, blocks, runs: s.runs });
        if (rec.history.length > 50) rec.history.shift();
        ctx.save();
        const next = levels[levels.indexOf(level) + 1];
        let text = `🎉 ${pick(cheers)}`;
        if (stars < 3) text += ` Can you do it with ${level.par} block${level.par === 1 ? "" : "s"}? Try again for 3 stars.`;
        else if (firstEver && next && next.unit !== unit) text += ` You finished ${unit.name}! Next: ${next.unit.icon} ${next.unit.name}.`;
        s.won = { stars, text, next };
        draw();
        return showEnd(res);
      }
      s.fails++;
      rec.missed[res.result] = (rec.missed[res.result] || 0) + 1;
      ctx.save();
      const msgs = {
        bump: "💥 Bonk! The robot can't go there. Look at the red block. That's the step that went wrong.",
        short: "🤔 The robot stopped before the star. Does it need more steps?",
        gems: `💎 So close! The robot is on the star, but ${res.gemsLeft === 1 ? "a gem is" : "some gems are"} still left.`,
      };
      s.msg = { type: res.result === "bump" ? "bad" : "hint", text: msgs[res.result] };
      if (res.result === "short" && res.gemsLeft) s.msg.text = `🤔 The robot stopped early, and ${res.gemsLeft === 1 ? "1 gem is" : `${res.gemsLeft} gems are`} still left.`;
      draw();
      showEnd(res);
      app.querySelector(".board").onclick = () => draw(); // tap the board to put the robot back
    }

    // After a run, keep the robot where it stopped and the gems it picked up; a bumped block glows red.
    function showEnd(res) {
      const last = res.frames[res.frames.length - 1];
      const bot = app.querySelector(".bot");
      bot.style.setProperty("--r", last.r);
      bot.style.setProperty("--c", last.c);
      const d = bot.querySelector(".dir");
      if (d) d.className = `dir d-${last.dir}`;
      res.frames.forEach((f) => f.got.forEach((k) => { const g = app.querySelector(`[data-rc="${k}"] .gem`); if (g) g.classList.add("got"); }));
      if (res.result === "bump" && res.path) {
        const el = app.querySelector(`.program [data-path="${res.path.join("-")}"]`);
        if (el) el.classList.add("oops");
      }
    }

    draw();
  }

  api.hub = hub;
  api.play = play;
})(typeof window !== "undefined" ? window : globalThis);
