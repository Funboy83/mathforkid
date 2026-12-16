// Checks every Python lab level by really running it with Skulpt: model answers pass their own checks and
// code rules, bug programs really fail, predict code runs cleanly, and the friendly error messages fit.
// Run with: node test/python.test.js
require("../vendor/skulpt.min.js");
require("../vendor/skulpt-stdlib.js");
const Sk = globalThis.Sk;
const PL = require("../python.js");
const { units, levels, run, check, explain, ruleProblem, lines } = PL;

let failures = 0;
const fail = (id, msg) => { failures++; console.error(`${id}: ${msg}`); };
const compiles = (code) => { try { Sk.compile(code, "<stdin>.py", "exec", true); return true; } catch (e) { return false; } };

(async () => {
  const ids = new Set();
  for (const l of levels) {
    if (ids.has(l.id)) fail(l.id, "duplicate id");
    ids.add(l.id);
    if (!PL.KINDS[l.kind]) fail(l.id, `unknown kind ${l.kind}`);
    if (!l.task) fail(l.id, "no task text");
    if (l.unit.turtle) {
      // No screen in Node: the turtle code only has to be valid Python that follows the level's rules.
      if (!compiles(l.solution)) fail(l.id, "model answer doesn't compile");
      if (ruleProblem(l, l.solution)) fail(l.id, `model answer breaks a rule: ${ruleProblem(l, l.solution)}`);
      if (l.start && l.kind !== "free" && !ruleProblem(l, l.start)) fail(l.id, "start code already follows every rule");
      continue;
    }
    if (l.kind === "predict") {
      const r = await run(Sk, l.code, { input: (l.inputs || []).slice() });
      if (r.error) fail(l.id, `code to read crashes: ${r.error.type} ${r.error.msg}`);
      const n = lines(r.out).length;
      if (n < 1 || n > 5) fail(l.id, `prints ${n} lines; predict levels should print 1 to 5`);
      continue;
    }
    const good = await check(Sk, l, l.solution);
    if (!good.ok) fail(l.id, `model answer fails its own check: ${JSON.stringify({ kind: good.kind, diff: good.diff, error: good.error, msg: good.msg })}`);
    if (l.kind === "parsons") {
      const flipped = l.lines.slice().reverse().join("\n");
      if ((await check(Sk, l, flipped)).ok) fail(l.id, "lines in reverse order also pass");
    }
    if (l.start !== undefined && l.kind !== "free") {
      const bad = await check(Sk, l, l.start);
      if (bad.ok) fail(l.id, "start code already passes");
      if (["fix", "change"].includes(l.kind) && !l.start.trim()) fail(l.id, "fix and change levels need start code");
    }
    if (l.kind === "fix") {
      const r = await run(Sk, l.start, { input: l.tests[0].slice(), seed: l.seed });
      const want = await run(Sk, l.solution, { input: l.tests[0].slice(), seed: l.seed });
      if (!r.error && r.out === want.out && !l.tests.length) fail(l.id, "bug doesn't show when run");
    }
  }

  // Other correct answers win too: the checks compare what a program prints, not how it is written.
  const byId = (id) => levels.find((l) => l.id === id);
  const passes = async (id, code, expectOk = true) => {
    const r = await check(Sk, byId(id), code);
    if (r.ok !== expectOk) fail(id, `${expectOk ? "should pass" : "should fail"}:\n${code}\n${JSON.stringify(r.diff || r.error || r.msg || r.kind)}`);
  };
  await passes("pyprint-3", `print('I am a coder')\nprint('Python is fun')  # done`);
  await passes("pyprint-3", `print("I am a coder")`, false);
  await passes("pyprint-3", `print("i am a coder")\nprint("Python is fun")`, false);
  await passes("pyvar-6", `print("Seconds in a day:", 86400)`, false);
  await passes("pyvar-6", `h = 24\nm = 60\ns = 60\ntotal = h * m * s\nprint("Seconds in a day:", total)`);
  await passes("pyinput-4", `x = int(input())\nprint("Double is", x + x)`);
  await passes("pyinput-4", `x = int(input())\nprint("Double is", 14)`, false);
  await passes("pyinput-5", `a = int(input("a? "))\nb = int(input("b? "))\nprint(a, "x", b, "=", a * b)`);
  await passes("pyif-5", `n = int(input())\nif n % 2 == 1:\n    print(f"{n} is odd")\nelse:\n    print(f"{n} is even")`);
  await passes("pyif-5", `n = int(input())\nprint(n, "is even")`, false);
  await passes("pyfor-3", `n = int(input())\ni = 1\nwhile i <= 10:\n    print(n, "x", i, "=", n * i)\n    i += 1`, false); // must use for
  await passes("pyfor-3", `n = int(input())\nfor k in range(10):\n    print(n, "x", k + 1, "=", n * (k + 1))`);
  await passes("pywhile-2", `n = 5\nwhile n > 0:\n    print(n)\n    n -= 1`);
  await passes("pywhile-3", `while input("Are we there yet? ") != "yes":\n    pass\nprint("Finally!")`);
  await passes("pywhile-3", `input()\nprint("Finally!")`, false);
  await passes("pylist-4", `foods = ["tacos", "rice", "pho"]\nfor f in foods:\n    print("I like", f)`);
  await passes("pylist-4", `foods = ["tacos", "rice", "pho"]\nfor f in foods:\n    print("I love", f)`, false);
  await passes("pyproj-1", `import random\nsecret = random.randint(1, 50)\ncount = 0\nwhile True:\n    g = int(input("? "))\n    count += 1\n    if g < secret:\n        print("Too low!")\n    elif g > secret:\n        print("Too high!")\n    else:\n        print("You got it in", count, "guesses!")\n        break`);
  await passes("pyproj-1", `import random\nsecret = random.randint(1, 50)\nprint("You got it in 1 guesses!")`, false);
  await passes("pyproj-3", `import random\ncomputer = random.choice(["rock", "paper", "scissors"])\nme = input()\nprint("Computer picked", computer)\nbeats = {"rock": "scissors", "paper": "rock", "scissors": "paper"}\nif me == computer:\n    print("Tie!")\nelif beats[me] == computer:\n    print("You win!")\nelse:\n    print("You lose!")`);
  await passes("pyproj-4", `a = int(input())\nop = input()\nb = int(input())\nif op == "/" and b == 0:\n    print("Can't divide by 0!")\nelif op == "+":\n    print(a + b)\nelif op == "-":\n    print(a - b)\nelif op == "*":\n    print(a * b)\nelse:\n    print(a / b)`);
  await passes("pyproj-5", `print("hi")`, false);

  // A program that never stops is stopped, and the guessing game check can't hang.
  const forever = await run(Sk, "while True:\n    pass", { limit: 500 });
  if (!forever.error || forever.error.type !== "TimeLimitError") fail("engine", `endless loop should be stopped, got ${JSON.stringify(forever.error)}`);
  const asks = await check(Sk, byId("pyinput-4"), `while True:\n    input()`);
  if (asks.ok) fail("engine", "a program that keeps asking should not pass");
  // Error lines stay right when a random seed line is added in front.
  const seeded = await run(Sk, "x = 1\nprint(y)", { seed: 3 });
  if (!seeded.error || seeded.error.line !== 2) fail("engine", `seeded error should be on line 2, got ${JSON.stringify(seeded.error)}`);

  // Friendly errors.
  const says = async (code, bit, input = []) => {
    const r = await run(Sk, code, { input });
    const t = r.error ? explain(r.error, code) : "(no error)";
    if (!t.includes(bit)) fail("explain", `for:\n${code}\nexpected "${bit}", got "${t}" (${r.error && r.error.type}: ${r.error && r.error.msg})`);
  };
  await says(`print("hi)`, "quote");
  await says(`if 3 > 2\n    print("yes")`, "colon");
  await says(`x = 3\nif x = 3:\n    print("yes")`, "==");
  await says(`print("hi"`, ")");
  await says(`Print("hi")`, "Did you mean print");
  await says(`print(score)`, "Make a variable");
  await says(`age = input()\nprint(age + 1)`, "int( )", ["8"]);
  await says(`n = int(input())`, "whole number", ["seven"]);
  await says(`print(5 / 0)`, "divide by zero");
  await says(`x = [1, 2]\nprint(x[2])`, "counting starts at 0");
  await says(`for i in range(3):\nprint(i)`, "spaces at the start");

  const n = levels.length;
  console.log(failures ? `${failures} problem(s)` : `All ${n} Python lab levels in ${units.length} units OK`);
  process.exit(failures ? 1 : 0);
})();
