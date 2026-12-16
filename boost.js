// 🎯 Power-up path: a catch-up plan for a kid who is behind in math.
//
// 1. A short check-up finds which foundations are strong and which need work. It covers the
//    1st grade foundations (counting to 120, facts to 10 and 20, tens and ones) and then the core
//    2nd grade ones (place value to 1,000, adding and subtracting 2-digit numbers, word problems,
//    time, money).
// 2. Each "mission" is 8 questions: a worked example the first time a level is seen, then practice
//    that moves up a level after 3 right in a row and back down after 2 misses in a row. Two
//    questions in each mission are spaced review of skills already powered up, coming back
//    after 1, 2, 4, 8 and 16 missions.
// 3. Every question has a picture model when it helps (ten-frames, base-ten blocks, number lines,
//    bar models, clocks, coins), a hint after the first wrong try, and a 🔊 read-aloud button.
//
// The approach follows the What Works Clearinghouse practice guide "Assisting Students Struggling
// with Mathematics: Intervention in the Elementary Grades" (Fuchs et al., 2021): systematic
// instruction with worked examples, clear math language, visual representations, number lines,
// word problems taught by type (total, change, compare), and short timed fact practice.
//
// Progress is kept with the other skills under the ids "pu" (missions) and "pu-<strand>", so it is
// saved and synced to the cloud the same way.

(function (root) {
  const MS = root.MathSkills || (typeof require !== "undefined" ? require("./skills.js") : {});
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[R(0, arr.length - 1)];
  const clockSvg = MS.clockSvg;
  const NAMES = ["Sam", "Mia", "Leo", "Ava", "Ben", "Zoe", "Max", "Lily"];
  const THINGS = ["stickers", "marbles", "cookies", "crayons", "stamps", "shells", "cards", "rocks"];
  const pad = (m) => String(m).padStart(2, "0");

  // ---------- Picture models ----------
  const svgWrap = (w, h, body, cls = "") =>
    `<svg viewBox="0 0 ${w} ${h}" class="q-svg ${cls}" role="img" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // Ten-frames: a dots in purple, then b dots in orange, filling the first frame before the second.
  function tenFrameSvg(a, b = 0) {
    const frames = a + b > 10 ? 2 : 1, c = 34;
    let body = "";
    for (let f = 0; f < frames; f++) {
      const x0 = 6 + f * (5 * c + 16);
      for (let i = 0; i < 10; i++) {
        const x = x0 + (i % 5) * c, y = 6 + Math.floor(i / 5) * c, k = f * 10 + i;
        body += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
        if (k < a + b) body += `<circle cx="${x + c / 2}" cy="${y + c / 2}" r="${c / 2 - 5}" fill="${k < a ? "var(--accent)" : "var(--bar1)"}"/>`;
      }
    }
    return svgWrap(frames * (5 * c + 16) - 4, 2 * c + 12, body);
  }

  // Base-ten blocks: hundreds as flats, tens as rods, ones as little cubes.
  function baseTenSvg(n) {
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    const u = 7, S = 10 * u;
    let body = "", y = 6, w = 0;
    if (h) {
      for (let i = 0; i < h; i++) {
        const x = 6 + i * (S + 8);
        body += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>`;
        for (let k = 1; k < 10; k++) {
          body += `<line x1="${x + k * u}" y1="${y}" x2="${x + k * u}" y2="${y + S}" stroke="var(--accent)" stroke-opacity=".45"/>`;
          body += `<line x1="${x}" y1="${y + k * u}" x2="${x + S}" y2="${y + k * u}" stroke="var(--accent)" stroke-opacity=".45"/>`;
        }
      }
      w = 6 + h * (S + 8);
      y += S + 12;
    }
    let x = 6;
    for (let i = 0; i < t; i++) {
      body += `<rect x="${x}" y="${y}" width="${u}" height="${S}" fill="var(--bar2)" stroke="currentColor" stroke-width="1.5"/>`;
      for (let k = 1; k < 10; k++) body += `<line x1="${x}" y1="${y + k * u}" x2="${x + u}" y2="${y + k * u}" stroke="currentColor" stroke-opacity=".5"/>`;
      x += u + 9;
    }
    if (t && o) x += 10;
    for (let i = 0; i < o; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      body += `<rect x="${x + col * (u + 5)}" y="${y + S - u - row * (u + 5)}" width="${u}" height="${u}" fill="var(--bar1)" stroke="currentColor" stroke-width="1.2"/>`;
    }
    if (o) x += (o > 5 ? 2 : 1) * (u + 5);
    w = Math.max(w, x + 4, 40);
    return svgWrap(w, y + S + 6, body, h ? "wide" : "");
  }

  // Number line with jumps: points like [42, 40, 35], labels like ["−2", "−5"].
  function jumpsSvg(points, labels) {
    const lo = Math.min(...points), hi = Math.max(...points);
    const x0 = 30, x1 = 330, y = 80;
    const X = (v) => (hi === lo ? (x0 + x1) / 2 : x0 + ((v - lo) * (x1 - x0)) / (hi - lo));
    let body = `<line x1="${x0 - 18}" y1="${y}" x2="${x1 + 18}" y2="${y}" stroke="currentColor" stroke-width="3"/>`;
    const shown = [...new Set(points)];
    shown.forEach((v) => {
      body += `<line x1="${X(v)}" y1="${y - 10}" x2="${X(v)}" y2="${y + 10}" stroke="currentColor" stroke-width="3"/>`;
      body += `<text x="${X(v)}" y="${y + 32}" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">${v}</text>`;
    });
    for (let i = 1; i < points.length; i++) {
      const a = X(points[i - 1]), b = X(points[i]), mid = (a + b) / 2;
      const lift = Math.min(60, 18 + Math.abs(b - a) / 3);
      body += `<path d="M${a} ${y - 6} Q${mid} ${y - 6 - lift * 1.6} ${b} ${y - 6}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
      body += `<text x="${mid}" y="${y - 10 - lift * 0.8}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--accent)">${labels[i - 1]}</text>`;
    }
    body += `<circle cx="${X(points[points.length - 1])}" cy="${y}" r="7" fill="var(--accent)"/>`;
    return svgWrap(360, 122, body);
  }

  // Coins (25, 10, 5, 1) and $1 bills (100).
  function coinsSvg(values) {
    const look = { 100: [0, "$1"], 25: [27, "25¢"], 10: [19, "10¢"], 5: [23, "5¢"], 1: [20, "1¢"] };
    let body = "", x = 6, y = 8, rowH = 58, w = 0;
    for (const v of values) {
      const [r, label] = look[v];
      const iw = v === 100 ? 96 : 2 * r;
      if (x + iw > 380) { x = 6; y += rowH + 8; }
      if (v === 100) {
        body += `<rect x="${x}" y="${y + 4}" width="92" height="48" rx="6" fill="#bfe3c4" stroke="#2f7a3b" stroke-width="2.5"/>
          <text x="${x + 46}" y="${y + 36}" text-anchor="middle" font-size="22" font-weight="800" fill="#1f5a2a">$1</text>`;
      } else {
        const cy = y + rowH / 2, cx = x + r;
        body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${v === 1 ? "#e0a070" : "#d5dbe3"}" stroke="${v === 1 ? "#9a5a2a" : "#7b8794"}" stroke-width="2.5"/>
          <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="${r > 21 ? 15 : 12}" font-weight="800" fill="#33343a">${label}</text>`;
      }
      x += iw + 8;
      w = Math.max(w, x);
    }
    return svgWrap(Math.max(w, 60), y + rowH + 6, body);
  }

  // Bar models for word problems. "parts": a whole bar on top, two parts under it.
  // "compare": a bigger and a smaller bar, with the difference marked.
  function barSvg(kind, a, b, labels) {
    const W = 300, x0 = 20;
    const box = (x, y, w, t, fill) =>
      `<rect x="${x}" y="${y}" width="${w}" height="40" rx="6" fill="${fill}" stroke="currentColor" stroke-width="2"/>
       <text x="${x + w / 2}" y="${y + 27}" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${t}</text>`;
    let body = "";
    if (kind === "parts") {
      const wa = Math.max(50, Math.min(W - 50, (W * a) / (a + b)));
      body += box(x0, 10, W, labels[2], "var(--accent-soft)");
      body += box(x0, 60, wa, labels[0], "var(--card)") + box(x0 + wa, 60, W - wa, labels[1], "var(--card)");
      return svgWrap(W + 40, 110, body);
    }
    const wb = Math.max(60, Math.min(W - 60, (W * b) / a));
    body += box(x0, 10, W, labels[0], "var(--accent-soft)");
    body += box(x0, 60, wb, labels[1], "var(--card)");
    body += `<rect x="${x0 + wb}" y="60" width="${W - wb}" height="40" rx="6" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 5"/>
      <text x="${x0 + wb + (W - wb) / 2}" y="87" text-anchor="middle" font-size="20" font-weight="800" fill="var(--accent)">${labels[2]}</text>`;
    return svgWrap(W + 40, 110, body);
  }

  // A short row of a hundred chart, with one square to find.
  function chartRowSvg(start, hide) {
    let body = "";
    for (let i = 0; i < 6; i++) {
      const v = start + i, x = 6 + i * 56;
      body += `<rect x="${x}" y="6" width="52" height="52" rx="8" fill="${v === hide ? "var(--accent-soft)" : "var(--card)"}" stroke="currentColor" stroke-width="2"/>
        <text x="${x + 26}" y="40" text-anchor="middle" font-size="${v > 99 ? 17 : 20}" font-weight="800" fill="${v === hide ? "var(--accent)" : "currentColor"}">${v === hide ? "?" : v}</text>`;
    }
    return svgWrap(6 * 56 + 8, 64, body);
  }

  const S = (say, svg) => ({ say, svg });

  // ---------- Strands: the foundations, in teaching order ----------
  // gen(level) returns one question { text, answer, key, hint, svg?, hintSvg?, unit?, format? }.
  // example(level) returns { title, steps: [{ say, svg? }] }: a worked example shown before practice.
  const strands = [
    {
      id: "count", grade: 1, icon: "🔢", name: "Counting to 120",
      tip: "Count out loud together on walks or in the car, starting from a number like 87 and going past 100. Ask: what comes after 99? After 109?",
      gen(level) {
        if (level === 1) {
          const s = R(11, 95);
          return { text: `${s}, ${s + 1}, ${s + 2}, ?`, answer: String(s + 3), key: "next",
            hint: `Count on by 1 from ${s + 2}. Only the ones digit changes, unless it's a 9.`, hintSvg: chartRowSvg(s, s + 3) };
        }
        if (level === 2) {
          if (Math.random() < 0.5) {
            const s = pick([R(26, 96), R(96, 116)]), e = s - (s % 10) + 9;
            const n = Math.min(e, 117);
            return { text: `What number comes right after ${n}?`, answer: String(n + 1), key: n % 10 === 9 ? "after-9" : "after",
              hint: `After a 9 in the ones place, the ones go back to 0 and the tens go up by 1.`, hintSvg: chartRowSvg(n - 4, n + 1) };
          }
          const m = pick([R(2, 12) * 10, R(21, 99), R(101, 120)]);
          return { text: `What number comes right before ${m}?`, answer: String(m - 1), key: m % 10 === 0 ? "before-0" : "before",
            hint: `Count back 1 from ${m}.`, hintSvg: chartRowSvg(m - 3, m - 1) };
        }
        const s = R(1, 9) + R(0, 6) * 10;
        if (Math.random() < 0.5) return { text: `${s}, ${s + 10}, ${s + 20}, ?`, answer: String(s + 30), key: "by10",
          hint: `Each number is 10 more. The tens digit goes up by 1, the ones digit stays ${s % 10}.`, hintSvg: jumpsSvg([s, s + 10, s + 20, s + 30], ["+10", "+10", "+10"]) };
        const n = R(21, 109);
        return { text: `What is 10 more than ${n}?`, answer: String(n + 10), key: "10more",
          hint: `10 more: the tens go up by 1, the ones stay the same.`, hintSvg: jumpsSvg([n, n + 10], ["+10"]) };
      },
      example(level) {
        if (level === 1) return { title: "Count on by 1", steps: [
          S("When we count, the ones digit goes up by 1 each time.", chartRowSvg(34, -1)),
          S("34, 35, 36, 37, 38, 39. When the ones get to 9, the next number starts a new ten."),
          S("39, then 40! The tens go up by 1, and the ones go back to 0."),
        ] };
        if (level === 2) return { title: "Crossing 100", steps: [
          S("After 99 comes 100. After 100 we count the same way again: 101, 102, 103 ...", chartRowSvg(97, -1)),
          S("After 109 comes 110. After 119 comes 120."),
          S("Before means one less. What comes right before 60? Count back 1: 59."),
        ] };
        return { title: "Count by 10s from any number", steps: [
          S("Start at 23. 10 more is 33. The ones digit (3) stays the same.", jumpsSvg([23, 33, 43, 53], ["+10", "+10", "+10"])),
          S("Only the tens digit goes up: 23, 33, 43, 53."),
        ] };
      },
    },
    {
      id: "facts10", grade: 1, icon: "🖐️", name: "Facts to 10",
      tip: "Play \"make 10\" with fingers or a ten-frame drawn on paper: show 7, ask how many more make 10. Quick and short, a few minutes a day.",
      gen(level) {
        if (level === 1) {
          const a = R(1, 8), b = R(1, 10 - a);
          return { text: `${a} + ${b} = ?`, answer: String(a + b), key: `${a}+${b}`, svg: tenFrameSvg(a, b),
            hint: `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.` };
        }
        if (level === 2) {
          const a = R(1, 9);
          return { text: `${a} + ? = 10`, answer: String(10 - a), key: `${a}+?=10`,
            hint: `How many empty boxes are left in the ten-frame?`, hintSvg: tenFrameSvg(a) };
        }
        const a = R(3, 10), b = R(1, a - 1);
        return { text: `${a} − ${b} = ?`, answer: String(a - b), key: `${a}-${b}`,
          hint: `Think addition: ${b} + ? = ${a}`, hintSvg: jumpsSvg([b, a], ["+?"]) };
      },
      example(level) {
        if (level === 1) return { title: "Count on", steps: [
          S("5 + 3. Here are 5 purple dots and 3 orange dots.", tenFrameSvg(5, 3)),
          S("Start at the bigger number, 5. Count on 3 more: 6, 7, 8."),
          S("5 + 3 = 8"),
        ] };
        if (level === 2) return { title: "Make 10", steps: [
          S("A ten-frame holds 10. Here are 7 dots.", tenFrameSvg(7)),
          S("Count the empty boxes: 3. So 7 + 3 = 10.", tenFrameSvg(7, 3)),
          S("Ten-pairs: 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5."),
        ] };
        return { title: "Subtract by thinking addition", steps: [
          S("9 − 4. Ask: 4 plus what makes 9?", jumpsSvg([4, 9], ["+5"])),
          S("4 + 5 = 9, so 9 − 4 = 5."),
        ] };
      },
    },
    {
      id: "facts20", grade: 1, icon: "🧠", name: "Facts to 20",
      tip: "Practice doubles (6 + 6, 7 + 7) and \"make 10\": 8 + 5 is 8 + 2 + 3. Then try the ⚡ Speed sprint on the Grade 2 tab, 1 minute a day.",
      gen(level) {
        if (level === 1) {
          const a = R(2, 9);
          if (Math.random() < 0.5) return { text: `${a} + ${a} = ?`, answer: String(2 * a), key: `${a}+${a}`,
            hint: `A double: ${a} and ${a} more.`, hintSvg: tenFrameSvg(a, a) };
          return { text: `${a} + ${a + 1} = ?`, answer: String(2 * a + 1), key: `${a}+${a + 1}`,
            hint: `Near double: ${a} + ${a} = ${2 * a}, and 1 more.` };
        }
        if (level === 2) {
          const a = R(6, 9), b = R(11 - a, 9);
          return { text: `${a} + ${b} = ?`, answer: String(a + b), key: `${a}+${b}`,
            hint: `Make 10 first: ${a} + ${10 - a} = 10. Then add the ${b - (10 - a)} that are left.`, hintSvg: tenFrameSvg(a, b) };
        }
        const a = R(11, 18), b = R(a - 9, 9);
        return { text: `${a} − ${b} = ?`, answer: String(a - b), key: `${a}-${b}`,
          hint: `Take away ${a - 10} to get to 10. Then take away ${b - (a - 10)} more.`,
          hintSvg: a - 10 === b ? jumpsSvg([a, 10], [`−${b}`]) : jumpsSvg([a, 10, a - b], [`−${a - 10}`, `−${b - (a - 10)}`]) };
      },
      example(level) {
        if (level === 1) return { title: "Doubles", steps: [
          S("6 + 6 is a double. Doubles are easy to remember: 6 + 6 = 12.", tenFrameSvg(6, 6)),
          S("6 + 7 is a near double: 6 + 6 = 12, and 1 more is 13."),
        ] };
        if (level === 2) return { title: "Make 10 to add", steps: [
          S("8 + 5. The ten-frame has 8. It needs 2 more to make 10.", tenFrameSvg(8)),
          S("Break 5 into 2 and 3. Put 2 in to make 10.", tenFrameSvg(8, 5)),
          S("10 + 3 = 13. So 8 + 5 = 13."),
        ] };
        return { title: "Back to 10 to subtract", steps: [
          S("14 − 6. First take away 4 to get to 10.", jumpsSvg([14, 10], ["−4"])),
          S("We still need to take away 2 more (4 + 2 = 6). 10 − 2 = 8.", jumpsSvg([14, 10, 8], ["−4", "−2"])),
          S("14 − 6 = 8"),
        ] };
      },
    },
    {
      id: "tens", grade: 1, icon: "🧱", name: "Tens and ones",
      tip: "Bundle straws or popsicle sticks into tens with rubber bands. Ask: how many tens? how many ones? what number is it?",
      gen(level) {
        if (level === 1) {
          const n = R(11, 99);
          return { text: "How many blocks?", svg: baseTenSvg(n), answer: String(n), key: "blocks",
            hint: `Each tall stick is 10. Count the sticks by 10s (${Math.floor(n / 10)} tens), then count on the little cubes.` };
        }
        if (level === 2) {
          const t = R(1, 9), o = R(0, 9);
          if (Math.random() < 0.5) return { text: `${t} tens and ${o} ones = ?`, answer: String(10 * t + o), key: "tens-ones",
            hint: `${t} tens is ${10 * t}. Then add ${o} ones.`, hintSvg: baseTenSvg(10 * t + o) };
          const n = 10 * t + o;
          return { text: `How many tens are in ${n}?`, answer: String(t), key: "how-many-tens",
            hint: `In ${n}, the left digit is the tens.`, hintSvg: baseTenSvg(n) };
        }
        const n = R(12, 89);
        if (Math.random() < 0.5) {
          const up = Math.random() < 0.5;
          return { text: `What is 10 ${up ? "more" : "less"} than ${n}?`, answer: String(up ? n + 10 : n - 10), key: up ? "10more" : "10less",
            hint: `Add or take away one ten stick. Only the tens digit changes.`, hintSvg: baseTenSvg(n) };
        }
        const t = R(2, 8), o = R(10, 15);
        return { text: `${t} tens and ${o} ones = ?`, answer: String(10 * t + o), key: "extra-ones",
          hint: `${o} ones is 1 ten and ${o - 10} ones. So it's ${t + 1} tens and ${o - 10} ones.`, hintSvg: baseTenSvg(10 * t + o) };
      },
      example(level) {
        if (level === 1) return { title: "Count blocks", steps: [
          S("A tall stick is 10 little cubes stuck together.", baseTenSvg(10)),
          S("Count the sticks by 10s: 10, 20, 30, 40.", baseTenSvg(47)),
          S("Then count on the cubes: 41, 42, 43, 44, 45, 46, 47. There are 47 blocks."),
        ] };
        if (level === 2) return { title: "Tens and ones", steps: [
          S("6 tens and 3 ones. 6 tens is 60.", baseTenSvg(63)),
          S("60 and 3 ones is 63. The 6 tells the tens, the 3 tells the ones."),
        ] };
        return { title: "10 more, 10 less", steps: [
          S("10 more than 45: add one more ten stick. 45 becomes 55.", baseTenSvg(55)),
          S("10 less than 45: take away a ten stick. 45 becomes 35. The ones don't change!"),
          S("Trick: 3 tens and 12 ones. 12 ones is 1 ten and 2 ones, so it's 4 tens and 2 ones: 42."),
        ] };
      },
    },
    {
      id: "place", grade: 2, icon: "🏛️", name: "Hundreds, tens, ones",
      tip: "Write a 3-digit number and ask what each digit is worth: in 352, the 3 is worth 300. Play \"build it\" with drawn squares, sticks and dots.",
      gen(level) {
        if (level === 1) {
          const n = R(101, 399);
          return { text: "How many blocks?", svg: baseTenSvg(n), answer: String(n), key: "blocks",
            hint: `Each big square is 100. Count hundreds (${Math.floor(n / 100)}), then tens by 10s, then ones.` };
        }
        if (level === 2) {
          const h = R(1, 9), t = R(0, 9), o = R(0, 9);
          if (Math.random() < 0.5) return { text: `${h * 100} + ${t * 10} + ${o} = ?`, answer: String(h * 100 + t * 10 + o), key: "expanded",
            hint: `Put the hundreds, tens and ones together: ${h} hundreds, ${t} tens, ${o} ones.` };
          return { text: `${h} hundreds, ${t} tens and ${o} ones = ?`, answer: String(h * 100 + t * 10 + o), key: "h-t-o",
            hint: `Write the digits in order: hundreds, tens, ones. A 0 still holds its place!` };
        }
        const n = R(110, 889);
        const kind = R(0, 2);
        if (kind === 0) {
          const step = pick([10, 100]), up = Math.random() < 0.5;
          return { text: `What is ${step} ${up ? "more" : "less"} than ${n}?`, answer: String(up ? n + step : n - step), key: `${up ? "+" : "-"}${step}`,
            hint: `Only the ${step === 10 ? "tens" : "hundreds"} digit changes.` };
        }
        if (kind === 1) {
          const h = R(1, 9), o = R(1, 9);
          return { text: `${h} hundreds and ${o} ones = ?`, answer: String(h * 100 + o), key: "zero-tens",
            hint: `There are 0 tens, so the middle digit is 0.`, hintSvg: baseTenSvg(h * 100 + o) };
        }
        const which = pick(["hundreds", "tens"]);
        const d = which === "hundreds" ? Math.floor(n / 100) * 100 : (Math.floor(n / 10) % 10) * 10;
        return { text: `In ${n}, what is the ${which} digit worth?`, answer: String(d), key: `worth-${which}`,
          hint: `${n} = ${Math.floor(n / 100) * 100} + ${(Math.floor(n / 10) % 10) * 10} + ${n % 10}` };
      },
      example(level) {
        if (level === 1) return { title: "Count hundreds, tens and ones", steps: [
          S("A big square is 10 tens. That's 100.", baseTenSvg(100)),
          S("Here are 2 hundreds, 3 tens and 4 ones.", baseTenSvg(234)),
          S("Count: 100, 200, then 210, 220, 230, then 231, 232, 233, 234."),
        ] };
        if (level === 2) return { title: "Put the parts together", steps: [
          S("400 + 60 + 5. That's 4 hundreds, 6 tens and 5 ones.", baseTenSvg(465)),
          S("Write the digits in order: 4, 6, 5. The number is 465."),
          S("Watch out for zeros: 3 hundreds, 0 tens and 8 ones is 308, not 38."),
        ] };
        return { title: "What a digit is worth", steps: [
          S("In 352, the 3 is in the hundreds place, so it's worth 300.", baseTenSvg(352)),
          S("The 5 is in the tens place, so it's worth 50. The 2 is worth 2."),
          S("100 more than 352 is 452: only the hundreds digit changes."),
        ] };
      },
    },
    {
      id: "add2", grade: 2, icon: "➕", name: "Adding bigger numbers",
      tip: "Ask your kid to explain out loud: \"add the tens, add the ones, and if the ones make 10 or more, trade them for a ten.\" Drawing sticks and dots helps.",
      gen(level) {
        if (level === 1) {
          const a = R(1, 8) * 10 + R(5, 9), b = R(10 - (a % 10), 9);
          const toTen = 10 - (a % 10);
          return { text: `${a} + ${b} = ?`, answer: String(a + b), key: "cross-ten",
            hint: `Get to the next ten: ${a} + ${toTen} = ${a + toTen}. Then add ${b - toTen} more.`,
            hintSvg: b === toTen ? jumpsSvg([a, a + b], [`+${b}`]) : jumpsSvg([a, a + toTen, a + b], [`+${toTen}`, `+${b - toTen}`]) };
        }
        if (level === 2) {
          const a = R(1, 7) * 10 + R(0, 8), b = R(1, 8 - Math.floor(a / 10)) * 10 + R(0, 9 - (a % 10));
          return { text: `${a} + ${b} = ?`, answer: String(a + b), key: "no-regroup",
            hint: `Tens first: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${(Math.floor(a / 10) + Math.floor(b / 10)) * 10}. Then ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.` };
        }
        let a, b;
        do { a = R(15, 69); b = R(12, 89 - a); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
        const ta = Math.floor(a / 10) * 10, tb = Math.floor(b / 10) * 10, ones = (a % 10) + (b % 10);
        return { text: `${a} + ${b} = ?`, answer: String(a + b), key: "regroup",
          hint: `Tens: ${ta} + ${tb} = ${ta + tb}. Ones: ${a % 10} + ${b % 10} = ${ones}, that's 1 ten and ${ones - 10} ones. ${ta + tb} + ${ones} = ?`,
          hintSvg: jumpsSvg([a, a + tb, a + b], [`+${tb}`, `+${b % 10}`]) };
      },
      example(level) {
        if (level === 1) return { title: "Jump to the next ten", steps: [
          S("37 + 5. 37 needs 3 more to get to 40.", jumpsSvg([37, 40], ["+3"])),
          S("5 is 3 and 2. 37 + 3 = 40, then 40 + 2 = 42.", jumpsSvg([37, 40, 42], ["+3", "+2"])),
          S("37 + 5 = 42"),
        ] };
        if (level === 2) return { title: "Tens and ones", steps: [
          S("43 + 25. Add the tens: 40 + 20 = 60.", baseTenSvg(43)),
          S("Add the ones: 3 + 5 = 8."),
          S("60 + 8 = 68. So 43 + 25 = 68.", baseTenSvg(68)),
        ] };
        return { title: "Make a new ten", steps: [
          S("38 + 25. Tens: 30 + 20 = 50.", baseTenSvg(38)),
          S("Ones: 8 + 5 = 13. That's too many ones to stay ones!", baseTenSvg(25)),
          S("Trade 10 ones for 1 ten: 13 = 1 ten and 3 ones."),
          S("50 + 13 = 63. So 38 + 25 = 63.", baseTenSvg(63)),
        ] };
      },
    },
    {
      id: "sub2", grade: 2, icon: "➖", name: "Subtracting bigger numbers",
      tip: "Use a number line drawn on paper: start at the big number, jump back by tens, then by ones. Or count up from the small number to the big one.",
      gen(level) {
        if (level === 1) {
          const a = R(2, 9) * 10 + R(0, 5), b = R((a % 10) + 1, 9);
          const toTen = a % 10;
          return { text: `${a} − ${b} = ?`, answer: String(a - b), key: "cross-ten",
            hint: toTen ? `Jump back to the ten: ${a} − ${toTen} = ${a - toTen}. Then take away ${b - toTen} more.` : `${a} is a ten. Take away ${b}: think ${10} − ${b} = ${10 - b}.`,
            hintSvg: toTen ? jumpsSvg([a, a - toTen, a - b], [`−${toTen}`, `−${b - toTen}`]) : jumpsSvg([a, a - b], [`−${b}`]) };
        }
        if (level === 2) {
          const a = R(3, 9) * 10 + R(1, 9), b = R(1, Math.floor(a / 10) - 1) * 10 + R(0, a % 10);
          return { text: `${a} − ${b} = ?`, answer: String(a - b), key: "no-regroup",
            hint: `Tens: ${Math.floor(a / 10) * 10} − ${Math.floor(b / 10) * 10}. Ones: ${a % 10} − ${b % 10}.` };
        }
        let a, b;
        do { a = R(31, 95); b = R(12, a - 5); } while (a % 10 >= b % 10);
        const tb = Math.floor(b / 10) * 10, ob = b % 10, mid = a - tb, ten = mid - (mid % 10);
        return { text: `${a} − ${b} = ?`, answer: String(a - b), key: "regroup",
          hint: `Take away the tens: ${a} − ${tb} = ${mid}. Then take away ${ob}: first ${mid % 10} to get to ${ten}, then ${ob - (mid % 10)} more.`,
          hintSvg: mid % 10 ? jumpsSvg([a, mid, ten, a - b], [`−${tb}`, `−${mid % 10}`, `−${ob - (mid % 10)}`]) : jumpsSvg([a, mid, a - b], [`−${tb}`, `−${ob}`]) };
      },
      example(level) {
        if (level === 1) return { title: "Jump back to the ten", steps: [
          S("42 − 7. Jump back 2 to get to 40.", jumpsSvg([42, 40], ["−2"])),
          S("7 is 2 and 5. We still take away 5: 40 − 5 = 35.", jumpsSvg([42, 40, 35], ["−2", "−5"])),
          S("42 − 7 = 35"),
        ] };
        if (level === 2) return { title: "Tens and ones", steps: [
          S("68 − 23. Tens: 60 − 20 = 40.", baseTenSvg(68)),
          S("Ones: 8 − 3 = 5."),
          S("40 + 5 = 45. So 68 − 23 = 45."),
        ] };
        return { title: "Jump back on a number line", steps: [
          S("52 − 27. Take away the tens first: 52 − 20 = 32.", jumpsSvg([52, 32], ["−20"])),
          S("Now take away 7. Jump back 2 to get to 30.", jumpsSvg([52, 32, 30], ["−20", "−2"])),
          S("Then 5 more: 30 − 5 = 25.", jumpsSvg([52, 32, 30, 25], ["−20", "−2", "−5"])),
          S("52 − 27 = 25. Check: 25 + 27 = 52 ✓"),
        ] };
      },
    },
    {
      id: "words", grade: 2, icon: "📖", name: "Word problems",
      tip: "Read the problem together and ask \"What's happening? Are things being put together, changing, or compared?\" Then draw it before doing any math.",
      gen(level) {
        const n = pick(NAMES), t = pick(THINGS);
        const big = level === 1 ? 10 : 50;
        const kind = level === 3 ? R(0, 3) : R(0, 2);
        if (kind === 0) {
          const a = R(3, big), b = R(2, big);
          const q = level === 1 ? `${n} has ${a} red ${t} and ${b} blue ${t}. How many ${t} in all?`
            : `${n} found ${a} ${t} on Monday and ${b} ${t} on Tuesday. How many did ${n} find in all?`;
          return { text: q, answer: String(a + b), key: "total",
            svg: level === 1 ? barSvg("parts", a, b, [a, b, "?"]) : "",
            hint: `This is a TOTAL problem: two parts make the whole. Add the parts: ${a} + ${b}.`, hintSvg: barSvg("parts", a, b, [a, b, "?"]) };
        }
        if (kind === 1) {
          const a = R(5, big + 5), b = R(2, Math.min(a - 1, big));
          return { text: `${n} had ${a} ${t} and gave ${b} to a friend. How many ${t} does ${n} have now?`, answer: String(a - b), key: "change-less",
            svg: level === 1 ? barSvg("parts", a - b, b, ["?", b, a]) : "",
            hint: `This is a CHANGE problem: ${n} had ${a}, then it got smaller by ${b}. ${a} − ${b}.`, hintSvg: barSvg("parts", a - b, b, ["?", b, a]) };
        }
        if (kind === 2) {
          const a = R(4, big + 5), b = R(2, a - 2);
          const friend = pick(NAMES.filter((x) => x !== n));
          return { text: `${n} has ${a} ${t}. ${friend} has ${b} ${t}. How many more ${t} does ${n} have than ${friend}?`, answer: String(a - b), key: "compare",
            svg: level === 1 ? barSvg("compare", a, b, [a, b, "?"]) : "",
            hint: `This is a COMPARE problem: find the difference between ${a} and ${b}. ${a} − ${b}, or count up from ${b} to ${a}.`, hintSvg: barSvg("compare", a, b, [a, b, "?"]) };
        }
        const start = R(8, 45), more = R(5, 30);
        return { text: `${n} had some ${t}. Then ${n} got ${more} more. Now ${n} has ${start + more}. How many did ${n} have at the start?`, answer: String(start), key: "start-unknown",
          hint: `This is a CHANGE problem where the start is missing. The whole is ${start + more}, one part is ${more}. ${start + more} − ${more}.`,
          hintSvg: barSvg("parts", start, more, ["?", more, start + more]) };
      },
      example(level) {
        if (level === 1) return { title: "TOTAL problems", steps: [
          S("Mia has 6 red cars and 5 blue cars. How many cars in all?"),
          S("What's happening? Two groups are put together. That's a TOTAL problem.", barSvg("parts", 6, 5, [6, 5, "?"])),
          S("Parts: 6 and 5. The whole is missing. Add: 6 + 5 = 11 cars."),
        ] };
        if (level === 2) return { title: "CHANGE problems", steps: [
          S("Leo had 34 cards. He gave 12 away. How many now?"),
          S("What's happening? He started with 34, and it changed: it got smaller. That's a CHANGE problem.", barSvg("parts", 22, 12, ["?", 12, 34])),
          S("Start 34, change −12. 34 − 12 = 22 cards."),
        ] };
        return { title: "COMPARE problems", steps: [
          S("Ava has 45 shells. Ben has 28. How many more does Ava have?"),
          S("Two amounts are compared. That's a COMPARE problem. Find the difference.", barSvg("compare", 45, 28, [45, 28, "?"])),
          S("Count up from 28 to 45: 28 + 2 = 30, 30 + 15 = 45. 2 + 15 = 17 more.", jumpsSvg([28, 30, 45], ["+2", "+15"])),
        ] };
      },
    },
    {
      id: "time", grade: 2, icon: "⏰", name: "Telling time",
      tip: "Use a real clock with hands at home. A few times a day ask \"What time is it?\" and have your kid count the minutes by 5s from the 12.",
      gen(level) {
        const h = R(1, 12);
        const m = level === 1 ? pick([0, 30]) : level === 2 ? pick([0, 15, 30, 45]) : R(1, 11) * 5;
        return { text: "What time is it?", svg: clockSvg(h, m), answer: `${h}:${pad(m)}`, format: "time", key: m === 0 ? "o'clock" : m === 30 ? "half" : `:${pad(m)}`,
          hint: `The short hand is the hour: it's just past the ${h}. The long hand is the minutes: count by 5s from the 12.` };
      },
      example(level) {
        if (level === 1) return { title: "Hour and half hour", steps: [
          S("The short hand shows the hour. It points at the 3.", clockSvg(3, 0)),
          S("The long hand points at the 12. That means o'clock: 3:00."),
          S("When the long hand points at the 6, it's half past: 3:30. The short hand is halfway to 4.", clockSvg(3, 30)),
        ] };
        if (level === 2) return { title: "Quarter past and quarter to", steps: [
          S("Long hand on the 3: count by 5s: 5, 10, 15. It's 15 minutes past.", clockSvg(7, 15)),
          S("The short hand is just past the 7. So it's 7:15."),
          S("Long hand on the 9: 5, 10, 15 ... 45. That's 7:45.", clockSvg(7, 45)),
        ] };
        return { title: "Count by 5s", steps: [
          S("The short hand is between 4 and 5. The hour is 4 (the one it just passed).", clockSvg(4, 35)),
          S("The long hand is on the 7. Count by 5s from the 12: 5, 10, 15, 20, 25, 30, 35."),
          S("It's 4:35."),
        ] };
      },
    },
    {
      id: "money", grade: 2, icon: "🪙", name: "Counting money",
      tip: "Count real coins together, biggest coins first. Play store with toys priced under $1 and let your kid pay and give change.",
      gen(level) {
        if (level === 3) {
          if (Math.random() < 0.5) {
            const price = R(2, 19) * 5;
            return { text: `A toy costs ${price}¢. You pay $1 (100¢). How much change do you get?`, answer: String(100 - price), key: "change", unit: "¢",
              hint: `Count up from ${price}¢ to 100¢.`, hintSvg: jumpsSvg([price, Math.ceil(price / 10) * 10 === price ? price : Math.ceil(price / 10) * 10, 100].filter((v, i, a) => a.indexOf(v) === i), price % 10 ? [`+${Math.ceil(price / 10) * 10 - price}`, `+${100 - Math.ceil(price / 10) * 10}`] : [`+${100 - price}`]) };
          }
          const vals = [100, ...Array(R(1, 3)).fill(25), ...Array(R(0, 3)).fill(10), ...Array(R(0, 2)).fill(5)];
          const total = vals.reduce((s, v) => s + v, 0);
          return { text: "How many cents?", svg: coinsSvg(vals), answer: String(total), key: "bills", unit: "¢",
            hint: `$1 is 100¢. Then count on the coins, biggest first.` };
        }
        const kinds = level === 1 ? [10, 5, 1] : [25, 10, 5, 1];
        let vals = [];
        for (const v of kinds) vals.push(...Array(R(0, v === 25 ? 3 : 4)).fill(v));
        if (vals.length < 2) vals = [kinds[0], 1, 1];
        const total = vals.reduce((s, v) => s + v, 0);
        return { text: "How many cents?", svg: coinsSvg(vals), answer: String(total), key: level === 1 ? "dimes-nickels" : "with-quarters", unit: "¢",
          hint: `Start with the biggest coins and count on: quarters by 25, dimes by 10, nickels by 5, pennies by 1.` };
      },
      example(level) {
        if (level === 1) return { title: "Count dimes, nickels and pennies", steps: [
          S("A dime is 10¢, a nickel is 5¢, a penny is 1¢.", coinsSvg([10, 5, 1])),
          S("Start with the biggest: 10, 20 (two dimes). Then the nickel: 25. Then pennies: 26, 27.", coinsSvg([10, 10, 5, 1, 1])),
          S("That's 27¢."),
        ] };
        if (level === 2) return { title: "Start with quarters", steps: [
          S("A quarter is 25¢. Two quarters is 50¢.", coinsSvg([25, 25, 10, 5, 1])),
          S("Count on: 25, 50, then the dime 60, the nickel 65, the penny 66."),
          S("That's 66¢."),
        ] };
        return { title: "Making change", steps: [
          S("A toy costs 65¢. You pay $1, which is 100¢."),
          S("Count up from 65 to 100: +5 gets to 70, +30 gets to 100.", jumpsSvg([65, 70, 100], ["+5", "+30"])),
          S("5 + 30 = 35. Your change is 35¢."),
        ] };
      },
    },
  ];

  // ---------- Plan logic (no screen code, so it can be tested in Node) ----------
  const INTERVALS = [1, 2, 4, 8, 16]; // missions until the next review, by review box
  const MISSION = 8; // questions per mission
  const REVIEW_SLOTS = [2, 5]; // which questions in a mission are spaced review
  const strandById = (id) => strands.find((s) => s.id === id);
  const recId = (sid) => `pu-${sid}`;

  // What the check-up says about one strand: both right → strong, one right → growing, none → needs help.
  function placeFromCheck(easyOk, hardOk) {
    if (easyOk && hardOk) return { level: 3, done: true, status: "strong" };
    if (easyOk || hardOk) return { level: 2, done: false, status: "growing" };
    return { level: 1, done: false, status: "help" };
  }

  // Current status of a strand for the map and the parent page.
  function statusOf(st) {
    if (!st || !st.level) return "new";
    if (st.done) return "strong";
    return st.level >= 2 ? "growing" : "help";
  }

  // The strand to work on next: the first one, in teaching order, that isn't powered up yet.
  function focusStrand(prog) {
    return strands.find((s) => !((prog[recId(s.id)] || {}).done)) || null;
  }

  // Powered-up strands whose review is due, oldest first; if none are due, any powered-up strand
  // (mixing old skills in still helps), marked as not due so it doesn't move the schedule.
  function reviewPick(prog, now, used = []) {
    const done = strands.filter((s) => (prog[recId(s.id)] || {}).done && !used.includes(s.id));
    if (!done.length) return null;
    const due = done.filter((s) => (prog[recId(s.id)].due || 0) <= now).sort((a, b) => prog[recId(a.id)].due - prog[recId(b.id)].due);
    if (due.length) return { strand: due[0], due: true };
    return { strand: pick(done), due: false };
  }

  // After a due review question: right moves the strand to a longer gap, wrong brings it back soon.
  // Two wrong reviews in a row reopen the strand for practice at level 2.
  function afterReview(st, ok, now) {
    if (ok) {
      st.box = Math.min((st.box || 0) + 1, INTERVALS.length - 1);
      st.slips = 0;
    } else {
      st.box = 0;
      st.slips = (st.slips || 0) + 1;
      if (st.slips >= 2) { st.done = false; st.level = 2; st.slips = 0; }
    }
    st.due = now + INTERVALS[st.box || 0];
    return st;
  }

  // Adaptive level inside a mission: 3 right in a row → up (or powered up at level 3);
  // 2 misses in a row → down a level. Returns "up", "done", "down" or null.
  function stepLevel(st, ok, run) {
    if (ok) { run.right++; run.wrong = 0; } else { run.wrong++; run.right = 0; }
    if (run.right >= 3) {
      run.right = 0;
      if (st.level < 3) { st.level++; return "up"; }
      st.done = true;
      return "done";
    }
    if (run.wrong >= 2) {
      run.wrong = 0;
      if (st.level > 1) { st.level--; return "down"; }
    }
    return null;
  }

  // Mark a strand as powered up and schedule its first review.
  function powerUp(st, now) {
    st.done = true;
    st.level = 3;
    st.box = 0;
    st.slips = 0;
    st.due = now + INTERVALS[0];
    return st;
  }

  const logic = { strands, INTERVALS, MISSION, REVIEW_SLOTS, recId, strandById, placeFromCheck, statusOf, focusStrand, reviewPick, afterReview, stepLevel, powerUp,
    svg: { tenFrameSvg, baseTenSvg, jumpsSvg, coinsSvg, barSvg, chartRowSvg } };

  if (typeof document === "undefined") {
    if (typeof module !== "undefined" && module.exports) module.exports = logic;
    return;
  }

  // ---------- Screens ----------
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const STATUS = {
    strong: ["⚡", "Powered up", "strong"],
    growing: ["🌱", "Growing", "growing"],
    help: ["💪", "Let's practice", "help"],
    new: ["❔", "Not checked yet", "new"],
  };
  const cheers = ["Great job!", "You got it!", "Awesome!", "Super!", "Nailed it!", "Math star!", "Yes!"];
  const tries = ["Good try! We'll practice this one.", "Thanks! That one goes on the practice list.", "Good thinking. We'll work on that."];

  function say(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      const clean = String(text).replace(/<[^>]+>/g, " ").replace(/−/g, " minus ").replace(/\+/g, " plus ").replace(/=/g, " equals ")
        .replace(/\?/g, " what? ").replace(/¢/g, " cents").replace(/\$1/g, "1 dollar");
      const u = new SpeechSynthesisUtterance(clean);
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech on this device */ }
  }
  const speakBtn = (text) => `<button class="speak pu-speak" data-say="${esc(text)}" aria-label="Read aloud">🔊</button>`;

  let ctx, el, S2; // S2: this screen's state

  function open(container, context) {
    el = container;
    ctx = context;
    home();
  }

  const prog = () => {
    const out = {};
    for (const s of strands) { const st = ctx.peek(recId(s.id)); if (st) out[recId(s.id)] = st; }
    return out;
  };
  const missions = () => ((ctx.peek("pu") || {}).rounds || 0);
  const checked = () => !!(ctx.peek("pu") || {}).checkAt;
  const rec = (sid) => {
    const st = ctx.record(recId(sid));
    st.missed = st.missed || {};
    return st;
  };

  function bindCommon() {
    el.querySelectorAll(".pu-speak").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); say(b.dataset.say); }));
    const back = el.querySelector('[data-act="back"]');
    if (back) back.onclick = () => (S2 && S2.screen !== "home" ? home() : ctx.leave());
  }

  // ----- Home: the path map -----
  function home() {
    S2 = { screen: "home" };
    ctx.enter();
    const p = prog();
    const focus = focusStrand(p);
    let body;
    if (!checked()) {
      body = `<div class="pu-hero">
        <div class="pu-big">🎯</div>
        <h1>Power-up path</h1>
        <p class="sub">First, a quick check-up so we know what you already rock at, and what to power up next. No hints and no stars, just do your best!</p>
        <button class="next" data-act="check">Start the check-up</button>
      </div>`;
    } else {
      const nodes = strands.map((s, i) => {
        const st = p[recId(s.id)];
        const [ic, label, cls] = STATUS[statusOf(st)];
        const isFocus = focus && focus.id === s.id;
        const lvl = st && !st.done ? `<span class="pu-lvl">${"●".repeat(st.level)}${"○".repeat(3 - st.level)}</span>` : "";
        return `<button class="pu-node ${cls} ${isFocus ? "is-next" : ""}" data-sid="${s.id}">
          <span class="pu-step">${i + 1}</span>
          <span class="pu-icon">${s.icon}</span>
          <span class="pu-name">${s.name}<small>${s.grade === 1 ? "1st grade" : "2nd grade"} · ${ic} ${label}</small></span>
          ${isFocus ? '<span class="badge next">👉 Next</span>' : lvl}
        </button>`;
      }).join("");
      const doneN = strands.filter((s) => (p[recId(s.id)] || {}).done).length;
      body = `<div class="pu-hero">
        <h1>🎯 Power-up path</h1>
        <p class="sub">${doneN} of ${strands.length} powered up ⚡ · ${missions()} missions done</p>
        <button class="next" data-act="mission">${focus ? `🚀 Today's mission: ${focus.icon} ${focus.name}` : "🚀 Review mission"}</button>
        <p class="tip">8 questions. Do one or two missions a day.</p>
      </div>
      <div class="pu-path">${nodes}</div>
      <div class="row" style="margin-top:18px"><button class="btn" data-act="check">Do the check-up again</button></div>`;
    }
    el.innerHTML = `${ctx.topbar()}${body}`;
    bindCommon();
    const c = el.querySelector('[data-act="check"]');
    if (c) c.onclick = startCheck;
    const m = el.querySelector('[data-act="mission"]');
    if (m) m.onclick = () => startMission(focus);
    el.querySelectorAll(".pu-node").forEach((b) => (b.onclick = () => startMission(strandById(b.dataset.sid), true)));
  }

  // ----- Check-up: an easy and a hard question per strand; skip the hard one if the easy one is missed -----
  function startCheck() {
    S2 = { screen: "check", i: 0, part: 0, res: {}, input: "", queue: strands.map((s) => ({ s, level: 1 })) };
    nextCheck();
  }

  function nextCheck() {
    const c = S2;
    if (!c.queue.length) return finishCheck();
    const item = c.queue[0];
    // A break between the 1st grade part and the 2nd grade part.
    if (!c.breakShown && item.s.grade === 2) {
      c.breakShown = true;
      el.innerHTML = `${ctx.topbar()}<div class="result pop"><div class="pu-big">🙌</div>
        <div class="score">Halfway there!</div><div class="msg">Stand up, stretch, take a breath. Then let's do the rest.</div>
        <button class="next" data-act="go">Keep going</button></div>`;
      bindCommon();
      el.querySelector('[data-act="go"]').onclick = nextCheck;
      return;
    }
    c.q = item.s.gen(item.level === 1 ? 1 : 3);
    c.item = item;
    c.input = "";
    c.feedback = null;
    c.t0 = Date.now();
    c.n = (c.n || 0) + 1;
    renderQuestion();
  }

  function checkAnswer(ans) {
    const c = S2, item = c.item, ok = ans === c.q.answer;
    const r = (c.res[item.s.id] = c.res[item.s.id] || { easy: null, hard: null, slow: false });
    if (item.level === 1) r.easy = ok; else r.hard = ok;
    if (ok && item.s.id.startsWith("facts") && Date.now() - c.t0 > 6000) r.slow = true; // right but counted slowly
    c.queue.shift();
    if (item.level === 1 && ok) c.queue.unshift({ s: item.s, level: 3 });
    if (!ok) {
      const st = rec(item.s.id);
      st.missed[c.q.key] = (st.missed[c.q.key] || 0) + 1;
    }
    c.feedback = ok ? { type: "good", msg: `✅ ${pick(cheers)}` } : { type: "hint", msg: `👍 ${pick(tries)}` };
    c.locked = true;
    renderQuestion();
    setTimeout(() => { c.locked = false; nextCheck(); }, ok ? 700 : 1300);
  }

  function finishCheck() {
    const now = missions();
    const summary = [];
    for (const s of strands) {
      const r = S2.res[s.id] || { easy: false, hard: false };
      const place = placeFromCheck(r.easy, r.hard);
      if (place.done && r.slow) { place.done = false; place.level = 3; place.status = "growing"; } // right but not fluent yet
      const st = rec(s.id);
      st.level = place.level;
      st.done = false;
      if (place.done) powerUp(st, now);
      st.asked = (st.asked || 0) + (r.hard === null ? 1 : 2);
      st.firstTry = (st.firstTry || 0) + (r.easy ? 1 : 0) + (r.hard ? 1 : 0);
      st.check = { at: new Date().toISOString(), easy: !!r.easy, hard: !!r.hard, slow: !!r.slow, status: place.status };
      summary.push([s, place.status]);
    }
    const pu = ctx.record("pu");
    pu.checkAt = new Date().toISOString();
    pu.checks = (pu.checks || 0) + 1;
    pu.asked = (pu.asked || 0) + 1;
    ctx.save();
    const strong = summary.filter(([, st]) => st === "strong").map(([s]) => `${s.icon} ${s.name}`);
    const first = focusStrand(prog());
    el.innerHTML = `${ctx.topbar()}<div class="result pop">
      <div class="pu-big">🎉</div>
      <div class="score">Check-up done!</div>
      ${strong.length ? `<div class="msg">You already rock at: ${strong.join(", ")} ⚡</div>` : `<div class="msg">Now we know where to start. Every mission makes you stronger! 💪</div>`}
      ${first ? `<div class="msg">First power-up: ${first.icon} ${first.name}</div>` : ""}
      <div class="row"><button class="btn primary" data-act="map">See my path</button></div>
    </div>`;
    bindCommon();
    el.querySelector('[data-act="map"]').onclick = home;
  }

  // ----- Mission: worked example, then 8 adaptive questions with 2 spaced-review slots -----
  function startMission(strand, chosen) {
    if (!strand) strand = null;
    const st = strand ? rec(strand.id) : null;
    if (st && !st.level) st.level = 1;
    S2 = { screen: "mission", strand, chosen, n: 0, score: 0, usedReview: [], run: { right: 0, wrong: 0 }, events: [], input: "", streak: 0 };
    if (strand && !st.done && !(st.seen || {})[st.level]) return showExample(strand, st.level, nextMissionQ);
    nextMissionQ();
  }

  function showExample(strand, level, then, note = "") {
    const ex = strand.example(level);
    const st = rec(strand.id);
    st.seen = Object.assign({}, st.seen, { [level]: true });
    ctx.save();
    let step = 0;
    const draw = () => {
      const shown = ex.steps.slice(0, step + 1).map((s, i) => `<div class="pu-ex-step ${i === step ? "pop" : ""}">
        <p><span class="pu-num">${i + 1}</span> ${esc(s.say)} ${speakBtn(s.say)}</p>${s.svg || ""}</div>`).join("");
      const last = step >= ex.steps.length - 1;
      el.innerHTML = `${ctx.topbar()}<div class="qcard pu-example">
        ${note ? `<div class="feedback hint">${note}</div>` : ""}
        <div class="pu-ex-title">👀 Watch me: ${esc(ex.title)}</div>
        <div class="tip">${strand.icon} ${strand.name} · Level ${level}</div>
        ${shown}
        <button class="next" data-act="step">${last ? "My turn! ✋" : "Next step ▶"}</button>
      </div>`;
      bindCommon();
      el.querySelector('[data-act="step"]').onclick = () => { if (last) then(); else { step++; draw(); } };
    };
    draw();
  }

  function nextMissionQ() {
    const m = S2;
    if (m.n >= MISSION) return finishMission();
    const now = missions();
    const p = prog();
    let src = null, level, review = null;
    // review slots, or every question when all strands are powered up
    if (REVIEW_SLOTS.includes(m.n) || !m.strand) {
      review = reviewPick(p, now, m.usedReview);
      if (review) { src = review.strand; m.usedReview.push(src.id); level = R(2, 3); }
    }
    if (!src) {
      if (!m.strand) m.strand = strands[m.n % strands.length];
      src = m.strand;
      const st = rec(src.id);
      level = st.done ? 3 : st.level || 1;
      review = null;
    }
    let q, guard = 0;
    do { q = src.gen(level); } while (m.q && q.text === m.q.text && (q.svg || "") === (m.q.svg || "") && ++guard < 10);
    m.q = q;
    m.src = src;
    m.level = level;
    m.review = review;
    m.n++;
    m.tries = 0;
    m.input = "";
    m.done = false;
    m.feedback = null;
    renderQuestion();
  }

  function missionAnswer(ans) {
    const m = S2, q = m.q, ok = ans === q.answer;
    const st = rec(m.src.id);
    if (ok) {
      st.asked = (st.asked || 0) + 1;
      if (m.tries === 0) { m.score++; m.streak++; st.firstTry = (st.firstTry || 0) + 1; } else m.streak = 0;
      m.done = true;
      m.feedback = { type: "good", msg: m.tries === 0 ? `✅ ${pick(cheers)}` : "✅ You figured it out!" };
    } else if (m.tries === 0) {
      m.tries = 1;
      m.streak = 0;
      m.input = "";
      m.feedback = { type: "hint", msg: `💡 Not quite. ${q.hint}`, svg: q.hintSvg || "", say: `Not quite. ${q.hint}` };
      return renderQuestion();
    } else {
      st.asked = (st.asked || 0) + 1;
      st.missed[q.key] = (st.missed[q.key] || 0) + 1;
      m.done = true;
      m.input = q.answer.replace(":", "");
      m.feedback = { type: "bad", msg: `The answer is <b>${q.answer}${q.unit ? " " + q.unit : ""}</b>. ${q.hint}`, svg: q.hintSvg || "", say: `The answer is ${q.answer}. ${q.hint}` };
    }
    const firstTry = ok && m.tries === 0;
    const now = missions();
    if (m.review) {
      if (m.review.due) afterReview(st, firstTry, now);
    } else if (!st.done) {
      const ev = stepLevel(st, firstTry, m.run);
      if (ev === "done") powerUp(st, now + 1);
      if (ev) m.events.push(ev);
      m.levelEvent = ev;
    }
    ctx.save();
    renderQuestion();
  }

  function afterMissionQ() {
    const m = S2, ev = m.levelEvent;
    m.levelEvent = null;
    if (ev === "up") {
      const st = rec(m.strand.id);
      if (!(st.seen || {})[st.level]) return showExample(m.strand, st.level, nextMissionQ, `⚡ Level up! You're on level ${st.level} now. Here's something new.`);
      return toast(`⚡ Level up! Level ${st.level}`, nextMissionQ);
    }
    if (ev === "down") {
      const st = rec(m.strand.id);
      return showExample(m.strand, st.level, nextMissionQ, "Let's look at one together again. Watching is how we learn! 💪");
    }
    if (ev === "done") return toast(`🎉 ${m.strand.icon} ${m.strand.name} is powered up! ⚡`, nextMissionQ);
    nextMissionQ();
  }

  function toast(msg, then) {
    el.innerHTML = `${ctx.topbar()}<div class="result pop"><div class="score">${msg}</div><button class="next" data-act="go">Keep going →</button></div>`;
    bindCommon();
    el.querySelector('[data-act="go"]').onclick = then;
  }

  function finishMission() {
    const m = S2;
    const stars = m.score >= 8 ? 3 : m.score >= 6 ? 2 : m.score >= 4 ? 1 : 0;
    const pu = ctx.record("pu");
    pu.rounds = (pu.rounds || 0) + 1;
    pu.asked = (pu.asked || 0) + MISSION;
    pu.history = pu.history || [];
    pu.history.push({ at: new Date().toISOString(), strand: m.strand ? m.strand.id : "review", score: m.score, total: MISSION });
    if (pu.history.length > 60) pu.history.shift();
    if (m.strand) {
      const st = rec(m.strand.id);
      st.rounds = (st.rounds || 0) + 1;
      st.bestStars = Math.max(st.bestStars || 0, stars); // counts toward stickers
      st.history = st.history || [];
      st.history.push({ at: new Date().toISOString(), score: m.score, total: MISSION, level: st.level });
      if (st.history.length > 50) st.history.shift();
    }
    ctx.save();
    const powered = m.events.includes("done");
    const ups = m.events.filter((e) => e === "up").length;
    const msg = stars === 3 ? "Amazing! 🌟" : stars === 2 ? "Great work! 💪" : stars === 1 ? "Good effort! Every mission makes your brain stronger." : "Tricky one! Mistakes help your brain grow. Let's try again tomorrow.";
    el.innerHTML = `${ctx.topbar()}
      ${stars === 3 || powered ? `<div class="confetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<span style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.8).toFixed(2)}s;font-size:${1.2 + Math.random() * 1.4}rem">${["⭐", "⚡", "🎉", "✨"][i % 4]}</span>`).join("")}</div>` : ""}
      <div class="result pop">
        <div class="pu-big">🚀</div>
        <div class="big-stars">${"★".repeat(stars)}${'<span class="off">★</span>'.repeat(3 - stars)}</div>
        <div class="score">${m.score} / ${MISSION} right the first time</div>
        ${powered ? `<div class="msg">⚡ ${m.strand.name} is powered up!</div>` : ups ? `<div class="msg">⚡ You leveled up ${ups > 1 ? `${ups} times` : ""}!</div>` : ""}
        <div class="msg">${msg}</div>
        <div class="row">
          <button class="btn primary" data-act="again">Another mission</button>
          <button class="btn" data-act="map">My path</button>
        </div>
      </div>`;
    bindCommon();
    el.querySelector('[data-act="again"]').onclick = () => startMission(m.chosen && m.strand && !rec(m.strand.id).done ? m.strand : focusStrand(prog()));
    el.querySelector('[data-act="map"]').onclick = home;
  }

  // ----- One question (check-up or mission) -----
  const shownInput = (q, input) => (q.format === "time" && input.length >= 3 ? `${input.slice(0, -2)}:${input.slice(-2)}` : input);

  function renderQuestion() {
    const m = S2, q = m.q, isCheck = m.screen === "check";
    const total = isCheck ? null : MISSION;
    const head = isCheck
      ? `🩺 Check-up · ${m.item.s.icon} ${m.item.s.name}`
      : `${m.review ? "🔁 Review · " : ""}${m.src.icon} ${m.src.name}${m.review ? "" : ` · Level ${m.level}`}`;
    const pct = isCheck ? (100 * (m.n - 1)) / (strands.length * 2) : (100 * (m.n - 1)) / total;
    const shown = m.input ? shownInput(q, m.input) : `<span class="placeholder">${q.format === "time" ? "?:??" : "?"}</span>`;
    const keypad = m.done || m.locked ? "" : `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="key" data-k="${d}">${d}</button>`).join("")}
      <button class="key" data-k="del">⌫</button><button class="key" data-k="0">0</button><button class="key go" data-k="ok">✓</button></div>`;
    const fb = m.feedback ? `<div class="feedback ${m.feedback.type} pop">${m.feedback.msg} ${m.feedback.say ? speakBtn(m.feedback.say) : ""}${m.feedback.svg || ""}</div>` : "";
    const next = !isCheck && m.done ? `<button class="next" data-act="next">${m.n >= MISSION ? "See my stars ⭐" : "Next →"}</button>` : "";
    el.innerHTML = `
      ${ctx.topbar(`<span class="pill">${isCheck ? "🩺" : `${m.n} / ${total}`}</span>`)}
      <div class="topbar"><div class="progress"><div style="width:${pct}%"></div></div><span class="streak">${!isCheck && m.streak >= 2 ? `🔥 ${m.streak}` : ""}</span></div>
      <div class="qcard">
        <div style="color:var(--muted);font-weight:700">${head}</div>
        <div class="qtext ${q.text.length > 40 ? "long" : ""}">${esc(q.text)} ${speakBtn(q.text)}</div>
        ${q.svg || ""}
        <div class="answer-box">${shown}${q.unit ? `<span class="unit">${q.unit}</span>` : ""}</div>
        ${q.format === "time" && !m.done ? '<div class="tip">Type the numbers, the : goes in by itself</div>' : ""}
        ${keypad}
        ${fb}
        ${next}
      </div>`;
    bindCommon();
    el.querySelectorAll(".key").forEach((b) => (b.onclick = () => key(b.dataset.k)));
    const n = el.querySelector('[data-act="next"]');
    if (n) n.onclick = afterMissionQ;
  }

  function key(k) {
    const m = S2, q = m.q;
    if (m.done || m.locked) return;
    if (k === "del") m.input = m.input.slice(0, -1);
    else if (k === "ok") {
      if (!m.input) return;
      const ans = shownInput(q, m.input);
      return m.screen === "check" ? checkAnswer(ans) : missionAnswer(ans);
    } else if (m.input.length < 4) m.input = (m.input === "0" ? "" : m.input) + k;
    if (m.feedback && m.feedback.type === "good") m.feedback = null;
    renderQuestion();
  }

  // ----- Parent page section: one kid's check-up and progress -----
  // Plain words for the question types in "Most missed" (number facts like 8+5 show as they are).
  const KEY_NAMES = {
    next: "next number", after: "number after", "after-9": "number after a 9 (like 39 → 40)", before: "number before", "before-0": "number before a ten (like 60 → 59)",
    by10: "counting by 10s", "10more": "10 more", "10less": "10 less", blocks: "counting blocks", "tens-ones": "tens and ones → number",
    "how-many-tens": "how many tens", "extra-ones": "more than 9 ones", expanded: "expanded form (400 + 20 + 5)", "h-t-o": "hundreds, tens, ones → number",
    "zero-tens": "numbers with 0 tens (like 307)", "worth-hundreds": "what a hundreds digit is worth", "worth-tens": "what a tens digit is worth",
    "+10": "+10", "-10": "−10", "+100": "+100", "-100": "−100", "cross-ten": "crossing a ten (37 + 5, 42 − 7)", "no-regroup": "2-digit, no regrouping",
    regroup: "2-digit with regrouping", total: "TOTAL problems", "change-less": "CHANGE problems (take away)", compare: "COMPARE problems",
    "start-unknown": "missing-start problems", "o'clock": "o'clock", half: "half past", "dimes-nickels": "dimes, nickels, pennies",
    "with-quarters": "coins with quarters", change: "making change", bills: "dollars and coins",
  };

  function parentHtml(peek) {
    const pu = peek("pu") || {};
    if (!pu.checkAt) return `<p class="pg-note">No check-up yet. It's the 🎯 Power-up path button on the Grade 2 tab.</p>`;
    const p = {};
    for (const s of strands) { const st = peek(recId(s.id)); if (st) p[recId(s.id)] = st; }
    const rows = strands.map((s) => {
      const st = p[recId(s.id)] || {};
      const chk = st.check ? STATUS[st.check.status] : STATUS.new;
      const now = STATUS[statusOf(st)];
      const acc = st.asked ? Math.round((100 * (st.firstTry || 0)) / st.asked) : null;
      const missed = Object.entries(st.missed || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${esc(KEY_NAMES[k] || k)} (${n}×)`).join(", ");
      return `<tr class="${now[2]}"><td>${s.icon} ${s.name}<small>${s.grade === 1 ? "1st grade" : "2nd grade"}</small></td>
        <td>${chk[0]} ${chk[1]}${st.check && st.check.slow ? "<small>right but slow</small>" : ""}</td>
        <td>${now[0]} ${st.done ? "Powered up" : `Level ${st.level || 1} of 3`}</td>
        <td>${acc === null ? "–" : `${acc}%`}<small>${st.asked || 0} answered</small></td>
        <td>${missed || "–"}</td></tr>`;
    }).join("");
    const weak = strands.filter((s) => !(p[recId(s.id)] || {}).done).slice(0, 3);
    const hist = (pu.history || []).slice(-7).map((h) => `${new Date(h.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${h.score}/${h.total}`).join(" · ");
    const nm = pu.rounds || 0;
    return `<p class="pg-note">Check-up on ${new Date(pu.checkAt).toLocaleDateString()} · ${nm} mission${nm === 1 ? "" : "s"} done${hist ? `<br>Last missions: ${hist}` : ""}</p>
      <div class="pg-scroll"><table class="pg-table"><thead><tr><th>Skill</th><th>Check-up</th><th>Now</th><th>Right first try</th><th>Most missed</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${weak.length ? `<h3>Try at home (no screen needed)</h3><ul class="pg-tips">${weak.map((s) => `<li><b>${s.icon} ${s.name}:</b> ${esc(s.tip)}</li>`).join("")}</ul>` : ""}`;
  }

  root.__powerup = { current: () => S2 && S2.q, screen: () => S2 && S2.screen }; // read-only hook for automated tests
  root.PowerUp = Object.assign({ open, parentHtml }, logic);
})(typeof window !== "undefined" ? window : globalThis);
