// Sanity check: every skill generates valid questions many times over.
// Run with: node test/skills.test.js
const { skills } = require("../skills.js");

let failures = 0;
const ids = new Set();
for (const s of skills) {
  if (ids.has(s.id)) { console.error(`duplicate id ${s.id}`); failures++; }
  ids.add(s.id);
  for (let i = 0; i < 2000; i++) {
    const q = s.gen();
    const problems = [];
    if (!q.text) problems.push("missing text");
    if (typeof q.answer !== "string" || q.answer === "") problems.push("answer must be a non-empty string");
    if (!q.hint) problems.push("missing hint");
    if (q.key === undefined) problems.push("missing key");
    if (q.choices) {
      if (!q.choices.includes(q.answer)) problems.push("answer not in choices");
      if (new Set(q.choices).size !== q.choices.length) problems.push("duplicate choices");
      if (q.choices.length < 2) problems.push("too few choices");
    } else if (q.format === "time") {
      if (!/^(1[0-2]|[1-9]):[0-5]\d$/.test(q.answer)) problems.push(`bad time answer: ${q.answer}`);
    } else if (!/^\d+$/.test(q.answer)) {
      problems.push(`keypad answer is not a whole number: ${q.answer}`);
    } else if (q.answer.length > 5) {
      problems.push(`keypad answer is longer than the 5 digits the keypad allows: ${q.answer}`);
    }
    if (q.text.includes("NaN") || q.answer.includes("NaN") || (q.svg || "").includes("NaN")) problems.push("NaN");
    if (problems.length) {
      failures++;
      console.error(`${s.id}: ${problems.join(", ")}`, q);
      break;
    }
  }
}
const perGrade = [...new Set(skills.map((s) => s.grade))].sort().map((g) => `${skills.filter((s) => s.grade === g).length} grade ${g}`);
console.log(`${skills.length} skills checked (${perGrade.join(", ")})`);
if (failures) { console.error(`${failures} failing skill(s)`); process.exit(1); }
console.log("all good");
